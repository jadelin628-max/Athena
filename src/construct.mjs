/*
 * src/construct.mjs —— R6 建构环（初学阶段，与提取模式并列的两套会话之一）
 *
 * 依据 docs/QUESTION.md：
 *   - 科目级开关：bySubject[sid].mode = 'construct' | 'retrieval'，只落本地，按科目独立。
 *   - 并列两套会话：建构会话自带 seed / queue / 每卡阶段状态，不复用也不改提取会话的
 *     deck / pos / frontier；切回提取时原有队列与进度原样保留（不在现有队列上加 flag）。
 *   - 六阶段阶梯：0 前置诊断 → 1 研读（外显每步理由）→ 2 自我解释（具体提示 +
 *     外显回答 + 参考反馈）→ 3 补全式提取（只写一个关键步骤）→ 4 辨别练习（A 还是 B）
 *     → 5 独立提取。毕业条件①要求前置集 100% 走完阶段 1–5，故诊断不跳过任何阶段，
 *     只记录自评并把「自评能说清」的卡轮到队尾，让真正不会的先练。
 *   - 连续失败退回：失败累计到 FAIL_LIMIT 时回到研读并标记「建构中」，不计掌握度。
 *   - 毕业（可回退、不自动跳）：① 前置集 100% 走完 1–5；② 每卡阶段 4/5 连续
 *     INDEPENDENT_TARGET 次独立成功；③ 用户显式确认。
 *   - 数据迁移（关键）：建构期过程状态**不可换算为 FSRS 初始 stability**，也不做
 *     「建构进度 → 掌握度%」映射；graduate() 只改本地状态，绝不触碰 DB.cards。
 *     迁移后卡片仍按 state='new' 起算，只留本地 constructedAt 标记用于统计；
 *     此后的复习一律按 docs/QUESTION.md 的自由回忆口径出题。
 *
 * 内容纪律（见 docs/QUESTION.md）：题面取自 front，步骤与参考解释取自 back 的句读切分，
 * 辨别练习用关联邻居的 title 做 A/B；素材不足时该步如实退化为自评，不硬凑选项、不编造知识点。
 *
 * 状态只落 localStorage 的独立键，不进 DB / 云同步载荷 / FSRS 输入 / 今日复习计数。
 */
const CONSTRUCT_KEY = 'athena_construct_v1';
const INDEPENDENT_TARGET = 2;   // 阶段 5 连续独立成功次数 N
const FAIL_LIMIT = 3;           // 连续失败退回阈值
const PHASE_LABELS = ['前置诊断', '知识研读', '自我解释', '补全式提取', '辨别练习', '独立提取'];
const STAGE_KEYS = ['1', '2', '3', '4', '5']; // 毕业条件①所说的「阶段 1–5」

// ---------------- 纯状态 ----------------

function constructStateEmpty() { return { v: 1, bySubject: {} }; }

/** 取某科建构状态（带默认值，不修改入参）。 */
function subjectState(state, sid) {
  const s = (state && state.v === 1 && state.bySubject) ? state : constructStateEmpty();
  const d = (s.bySubject && s.bySubject[sid]) || {};
  return {
    mode: d.mode === 'construct' ? 'construct' : 'retrieval',
    startedAt: Number(d.startedAt) || 0,
    graduatedAt: Number(d.graduatedAt) || 0,
    seed: Array.isArray(d.seed) ? d.seed.slice() : [],
    queue: Array.isArray(d.queue) ? d.queue.slice() : [],
    cards: (d.cards && typeof d.cards === 'object') ? d.cards : {},
    turn: Number(d.turn) || 0
  };
}

/** 用补丁更新某科（纯函数，返回新状态）。 */
function updateSubject(state, sid, patch) {
  const s = (state && state.v === 1 && state.bySubject) ? state : constructStateEmpty();
  const cur = subjectState(s, sid);
  const next = Object.assign({}, cur, patch);
  const bySubject = Object.assign({}, s.bySubject);
  bySubject[sid] = next;
  return { v: 1, bySubject: bySubject };
}

function newCardRec() {
  return {
    phase: 0, streak: 0, fails: 0, constructing: false, diagnosed: '',
    done: {}, lastAt: 0, constructedAt: 0
  };
}

/** 每卡阶段记录（带默认值，不修改入参）。 */
function cardRec(state, sid, id) {
  const sub = subjectState(state, sid);
  const r = (sub.cards && sub.cards[id]) || {};
  return {
    phase: Math.max(0, Math.min(PHASE_LABELS.length - 1, Number(r.phase) || 0)),
    streak: Math.max(0, Number(r.streak) || 0),
    fails: Math.max(0, Number(r.fails) || 0),
    constructing: !!r.constructing,
    diagnosed: r.diagnosed === 'yes' || r.diagnosed === 'no' ? r.diagnosed : '',
    done: (r.done && typeof r.done === 'object') ? r.done : {},
    lastAt: Number(r.lastAt) || 0,
    constructedAt: Number(r.constructedAt) || 0
  };
}

function updateCard(state, sid, id, patch) {
  const sub = subjectState(state, sid);
  const cards = Object.assign({}, sub.cards);
  cards[id] = Object.assign(cardRec(state, sid, id), patch);
  return updateSubject(state, sid, { cards: cards });
}

/** 一张卡是否建构完成：走完阶段 1–5 且阶段 5 连续 N 次无支架独立成功。 */
function cardDone(rec) {
  const r = rec || newCardRec();
  const walked = STAGE_KEYS.every(function (k) { return !!r.done?.[k]; });
  return walked && (Number(r.streak) || 0) >= INDEPENDENT_TARGET;
}

function modeOf(state, sid) { return subjectState(state, sid).mode; }
function constructModeOn(state, sid) { return modeOf(state, sid) === 'construct'; }

/** 科目级开关（可逆）。只有 graduate() 才写 graduatedAt / constructedAt。 */
function setMode(state, sid, mode, t) {
  const next = mode === 'construct' ? 'construct' : 'retrieval';
  const sub = subjectState(state, sid);
  const patch = { mode: next };
  if (next === 'construct' && !sub.startedAt) patch.startedAt = Number(t) || 0;
  return updateSubject(state, sid, patch);
}

/** 幂等地建立建构会话：seed 一致则原样返回；变化则保留已有进度、把新卡追加进队列。 */
function ensureSession(state, sid, seedIds, t) {
  const cur = subjectState(state, sid);
  const seed = [];
  const seen = {};
  (Array.isArray(seedIds) ? seedIds : []).forEach(function (id) {
    if (typeof id !== 'string' || !id || seen[id]) return;
    seen[id] = true; seed.push(id);
  });
  if (!seed.length) return state;
  if (cur.seed.length === seed.length && cur.seed.every(function (id, i) { return id === seed[i]; })) return state;
  // 种子卡发生替换或归档时，保留旧卡记录以便后续恢复；只让当前种子进入活动队列。
  const cards = Object.assign({}, cur.cards);
  seed.forEach(function (id) {
    cards[id] = cur.cards[id] ? cardRec(state, sid, id) : newCardRec();
  });
  const queued = {};
  const queue = cur.queue.filter(function (id) {
    if (!seen[id] || queued[id] || cardDone(cards[id])) return false;
    queued[id] = true;
    return true;
  });
  seed.forEach(function (id) {
    if (!queued[id] && !cardDone(cards[id])) queue.push(id);
  });
  return updateSubject(state, sid, { seed: seed, queue: queue, cards: cards, turn: cur.turn });
}

/** 前置诊断：不跳过任何阶段；自评「能」的卡轮到队尾，让不会的先练。 */
function diagnoseCard(state, sid, id, knows, t) {
  const sub = subjectState(state, sid);
  if (sub.queue[0] !== id) return state;
  let out = updateCard(state, sid, id, {
    diagnosed: knows ? 'yes' : 'no', phase: 1, lastAt: Number(t) || 0
  });
  const q = subjectState(out, sid).queue.slice();
  if (knows && q.length > 1) {
    const head = q.shift();
    q.push(head);
    out = updateSubject(out, sid, { queue: q });
  }
  return out;
}

/**
 * 一次阶段判定。ok=true 走完本阶段并前进一步；阶段 5 连续成功累计 streak，
 * 未达 N 时仍停在阶段 5，靠轮转队列在不同卡之间形成间隔（避免集中练习）。
 * ok=false 清 streak，退回补全式 / 研读；连续失败到阈值标记「建构中」。
 */
function advanceCard(state, sid, id, ok, t, gap) {
  const rec = cardRec(state, sid, id);
  const phase = rec.phase;
  const done = Object.assign({}, rec.done);
  const patch = { lastAt: Number(t) || 0, done: done };
  if (ok) {
    patch.fails = 0;
    patch.constructing = false;
    if (phase >= 1 && phase <= 5) done[String(phase)] = true;
    if (phase === 5) {
      patch.streak = rec.streak + 1;
      patch.phase = 5;
    } else {
      patch.phase = Math.min(5, phase + 1);
    }
  } else {
    patch.fails = rec.fails + 1;
    patch.streak = 0;
    if (phase === 5) done['5'] = false;
    if (patch.fails >= FAIL_LIMIT) {
      patch.constructing = true;
      patch.phase = 1;
    } else {
      // 只回到已经走过的阶段，不能借自评跨过未完成的步骤。
      if (gap === 'concept' || gap === 'foundation') patch.phase = 1;
      else if (gap === 'contrast' && phase >= 4) patch.phase = 4;
      else patch.phase = phase === 5 ? 3 : 1;
    }
  }
  return updateCard(state, sid, id, patch);
}

/** 一次交互后轮转队列：完成的卡出队，未完成的轮到队尾（不同卡之间自然形成间隔）。 */
function focusChapter(state, sid, chapter, byId) {
  const sub = subjectState(state,sid);
  const selected = [], rest = [];
  for (const id of sub.queue) (byId.get(id) === chapter ? selected : rest).push(id);
  if (!selected.length) return state;
  return updateSubject(state,sid,{queue:selected.concat(rest)});
}

function advanceSession(state, sid, prerequisites, prereqsFor) {
  const sub = subjectState(state, sid);
  const id = sub.queue[0];
  if (!id) return state;
  const done = cardDone(sub.cards[id]);
  let queue = sub.queue.slice(1);
  // 首次失败优先补缺；正常轮转遇到新概念时，先安排尚未准备好的直接前置。
  // 只移动队内一张，不递归、不让刚练过的卡立即重现。
  const fails = cardRec(state, sid, id).fails;
  let needs = fails === 1 ? prerequisites : [];
  if (!fails && queue.length && prereqsFor && cardRec(state, sid, queue[0]).phase === 0) {
    needs = prereqsFor(queue[0]);
  }
  if (needs?.length) {
    const needed = new Set(needs);
    let best = -1, priority = 0;
    queue.forEach((other, i) => {
      if (!needed.has(other)) return;
      const rec = cardRec(state, sid, other);
      const rank = rec.fails ? 3 : rec.diagnosed === 'yes' ? 0 : rec.phase === 0 ? 2 : rec.phase < 4 ? 1 : 0;
      if (rank > priority) { priority = rank; best = i; }
    });
    if (best > 0) queue.unshift(queue.splice(best, 1)[0]);
  }
  if (!done) queue = queue.concat([id]);
  return updateSubject(state, sid, { queue: queue, turn: sub.turn + 1 });
}

// 只在未完成的学科队列内寻找可先练的基础。遇完成节点或章外节点即停止。
function constructRoute(sub, id, rel) {
  if (sub.mode !== 'construct') return null;
  const seed = new Set(sub.seed);
  const pending = new Set(sub.queue.filter(k => seed.has(k) && !cardDone(sub.cards[k])));
  if (!pending.has(id)) return null;
  const parent = new Map([[id,null]]);
  const ready = new Set();
  for (const k of parent.keys()) {
    let blocked = false;
    for (const edge of rel[k] || []) {
      if (edge.tag !== '前置' || !pending.has(edge.to) || edge.to === k) continue;
      blocked = true;
      if (!parent.has(edge.to)) parent.set(edge.to,k);
    }
    if (!blocked) ready.add(k);
  }
  // 同为可练基础时优先回访卡住的内容，其余沿用原队列次序。脏数据成环时不强行推荐。
  const order = sub.queue.filter(k => ready.has(k));
  const first = order.find(k => sub.cards[k]?.fails > 0) || order[0];
  if (!first) return null;
  const path = [];
  for (let k = first; k; k = parent.get(k)) path.push(k);
  return {first, path, gaps:parent.size-1};
}

function prioritizeConstruct(state, sid, id, expected, rel) {
  const sub = subjectState(state,sid);
  const route = constructRoute(sub,id,rel);
  if (!route || route.first !== expected || sub.queue[0] === expected) return state;
  return updateSubject(state,sid,{queue:[expected,...sub.queue.filter(k=>k!==expected)]});
}

function progressOf(state, sid) {
  const sub = subjectState(state, sid);
  const total = sub.seed.length;
  const done = sub.seed.filter(function (id) { return cardDone(sub.cards[id]); }).length;
  return {
    total: total,
    done: done,
    pct: total ? Math.round(done * 100 / total) : 0,
    remaining: sub.queue.length,
    pass: Math.floor(sub.turn / Math.max(1, total)) + 1
  };
}

/** 毕业条件①②：前置集 100% 走完 1–5 且每卡连续 N 次独立成功；③由界面显式确认。 */
function graduateEligible(state, sid) {
  const sub = subjectState(state, sid);
  if (!sub.seed.length || sub.queue.length) return false;
  return sub.seed.every(function (id) { return cardDone(sub.cards[id]); });
}

/**
 * 毕业迁移（可回退）：只写本地 mode / graduatedAt / constructedAt。
 * 绝不换算 stability、绝不映射掌握度、绝不写 DB.cards；卡片仍按 state='new' 起算。
 */
function graduate(state, sid, t) {
  if (!graduateEligible(state, sid)) return state;
  const sub = subjectState(state, sid);
  const cards = Object.assign({}, sub.cards);
  const at = Number(t) || 0;
  sub.seed.forEach(function (id) {
    const r = sub.cards[id];
    if (!r.constructedAt) cards[id] = Object.assign({}, r, { constructedAt: at });
  });
  return updateSubject(state, sid, {
    mode: 'retrieval', graduatedAt: at, cards: cards
  });
}

/** 重置建构进度（可回退后再从头建构），保留科目开关。 */
function resetSession(state, sid) {
  return updateSubject(state, sid, {
    seed: [], queue: [], cards: {}, turn: 0, graduatedAt: 0, startedAt: 0
  });
}

// ---------------- 阶段内容（全部由 front / back / peers 派生，不编造知识点） ----------------

function cHash(s) {
  let h = 5381;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}
// title 本身可能带公式，保留 $ 交给界面渲染，别把定界符删成裸命令。
function safeTitle(card) { return String((card && card.title) || '').replace(/`/g, '').trim() || '这张卡'; }
/** 把一段正文按句读切成句子：。；与换行都算断点；$$...$$ 整块不切。保留完整句子与行内公式。 */
function cSplitText(text) {
  const raw = String(text == null ? '' : text);
  if (!raw.trim()) return [];
  const math = [];
  const guarded = raw.replace(/~~~[\s\S]*?~~~|\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\*\*[^*\n]+\*\*/g, function (m) {
    math.push(m);
    return '\u0001' + (math.length - 1) + '\u0001';
  });
  const out = [];
  guarded.split(/[。；;\n]+/).forEach(function (seg) {
    const t = seg.trim();
    if (!t) return;
    const restored = t.replace(/\u0001(\d+)\u0001/g, function (_, i) { return math[Number(i)] || ''; });
    out.push(restored);
  });
  return out;
}

/** 补全练习按句读拆分正文。缺正文就如实没有步骤。 */
function workedSteps(card, s) {
  return cSplitText(card && card.back).map(function (text, i) {
    const isMath = text.indexOf('$$') === 0;
    const m = /^\s*([^：:]{1,6})[：:]/.exec(text.replace(/\*\*/g, ''));
    const label = m ? m[1] : (isMath && i === 0 ? '结论' : ('第 ' + (i + 1) + ' 步'));
    return {
      label: label,
      text: text
    };
  });
}

/** 自我解释：具体提示 + 要求外显写一句话 + 参考解释作为反馈（Bisra 2018 / Chi 1994）。 */
function explainStep(card, s) {
  const title = safeTitle(card);
  const reference = (card && card.back) || '';
  return {
    prompt: '用自己的话解释「' + title + '」，写一句话说明依据或适用条件。',
    reference: reference
      ? '参考：' + reference
      : '参考：把它和已经会的前置知识连起来，能说出「由什么推出什么」就算解释到位。'
  };
}

/** 补全式提取：把研读里的一步挖空，只写出这一个关键步骤，再显示这一步自检。 */
function completeStep(card, s, peers) {
  const steps = workedSteps(card, s);
  const base = {
    kind: 'complete',
    prompt: ((card && card.front) || safeTitle(card)) + ' 请补出空缺的一步。',
    steps: steps, maskAt: -1,
    choices: null, correct: -1, reference: '', reveal: '',
    reason: '补全一步是撤支架的中间形态：先能写出关键一句，再谈整段独立提取。'
  };
  if (!steps.length) {
    return Object.assign(base, {
      prompt: '这张卡暂时没有可拆的步骤，先通读正面再自检。',
      reason: '没有可挖空的步骤，改为通读后自检，不硬凑选项。'
    });
  }
  const maskAt = steps.length > 1 ? Math.min(steps.length - 1, 1) : 0;
  return Object.assign(base, {
    maskAt: maskAt,
    reason: '先写出被遮住的这一步，再点「显示这一步」对照自检；能说清它为什么成立就算补全到位。'
  });
}

/** 辨别练习：用已关联的易混邻居的 title 做 A/B；没有邻居就退化为「前提 vs 边界」自评。 */
// 仅从可见卡中选取明确标注的辨析对象，允许跨章。
function constructPeers(card, cards, relations, eligible) {
  const tags = new Map();
  for (const edge of relations[card.id] || []) {
    if (eligible(edge.tag) && tags.get(edge.to) !== '对比') tags.set(edge.to, edge.tag);
  }
  const matches = cards.filter(c => c.id !== card.id && tags.has(c.id) && safeTitle(c) !== safeTitle(card));
  const contrast = matches.filter(c => tags.get(c.id) === '对比');
  return contrast.length ? contrast : matches;
}

function discriminateStep(card, s, peers) {
  const title = safeTitle(card);
  const front = card && card.front;
  const signal = front || title;
  const neighbors = (peers || []).map(function (p) { return safeTitle(p); })
    .filter(function (x) { return x && x !== '这张卡' && x !== title; });
  const base = { kind: 'discriminate', steps: [], maskAt: -1, reference: '', reveal: '' };
  if (neighbors.length) {
    const peer = neighbors[cHash(String(card.id) + '|disc') % neighbors.length];
    const k = cHash(String(card.id) + '|disc2') % 2;
    return Object.assign(base, {
      prompt: signal + ' 先说出适用的知识点和判断依据。',
      choices: k ? [peer, title] : [title, peer], correct: k ? 1 : 0,
      reason: '把「' + title + '」和「' + peer + '」摆在一起，练的是辨别而不是背结论。'
    });
  }
  // 没有可比邻居：从 back 里点出前提与边界，让学生先自己分清，再显示自检，不硬凑选项。
  const segs = cSplitText(card && card.back);
  const guard = segs.filter(function (t) { return /^(边界|易混|条件|触发)/.test(t); })[0] || (card && card.back);
  return Object.assign(base, {
    prompt: ((card && card.front) || title) + ' 说出成立条件和适用边界，再自检。',
    choices: null, correct: -1,
    reason: guard
      ? '参考：' + guard
      : '先默想一遍前提与边界，再对照答案自检；没有可比邻居就不硬凑 A/B。'
  });
}

/** 独立提取：题面用 front，答案用 back 或调用方传入的 reveal（单一路径）。 */
function independentStep(card, s, reveal) {
  return {
    kind: 'independent',
    prompt: String((card && card.front) || ''),
    reveal: String(reveal || (card && card.back) || ''),
    steps: [], maskAt: -1, choices: null, correct: -1, reference: '',
    reason: '无提示、独立回想；连续独立成功达到目标才算建构完成。'
  };
}

/** 当前阶段的界面描述。素材一律取自 card.front / card.back / peers；ctx.reveal 由提问引擎的 recall 视图提供。 */
// 共用毕业条件与存档。教学路径只决定当次任务、支架和核对依据。
const teachingTracks = {
  reasoning: ['推理','研读','论证','补式','变式','写出关键前提，说明如何推出结论。','改变一个前提，原推导在哪一步失效？'],
  concept: ['概念','研读','解释','补全','辨析','解释核心关系，并说明它成立的条件。','指出一个容易误用的情形，并说明边界。'],
  language: ['语言','语境','释义','复原','换用','写出含义和语境，说明形式或语气的选择。','换一个语境表达同一意思，核对搭配和语体。'],
  procedure: ['操作','示范','追踪','补步','排错','写下初始状态、关键操作和执行后的变化。','指出一个边界输入或失败条件，说明如何检查。'],
  practice: ['应用','观察','分析','复现','迁移','写明场景、判断依据和下一步行动。','改变一个情境条件，说明应如何调整做法。'],
  recite: ['背诵','通读','串联','续句','校勘','用自己的话串联文意，指出相邻句的照应。','按原句顺序默背，找出容易漏掉或混淆的字句。']
};
function teachingTrack(sid, card, guide) {
  if (guide && Object.hasOwn(teachingTracks,guide.track)) return guide.track;
  if (['poem','sishu','wujing'].includes(sid)) return 'recite';
  if (['en','jp','kr','fr','es'].includes(sid)) return 'language';
  if (['py','js','java','rust','clang','cppl','dsa'].includes(sid) || /~~~/.test(card.back)) return 'procedure';
  if (['research','social','shenlun','music'].includes(sid)) return 'practice';
  if (['math3','stats'].includes(sid) || /推导|计算|证明|估算|公式|定价|求解/.test(card.title) || /\$[^$]+\$/.test(card.back)) return 'reasoning';
  return 'concept';
}
function teachingStep(step, sid, card, rec, guide) {
  const track = teachingTrack(sid,card,guide);
  const plan = teachingTracks[track];
  const out = {...step,track,trackName:plan[0]};
  const familiar = rec.diagnosed==='yes' && !rec.fails;
  const transfer = guide?.transfer;
  // 熟悉卡的首轮先从题面生成，再一次展示完整材料。失败后恢复示范。
  out.trial = familiar && step.kind==='worked' && !guide?.steps;
  out.trialPrompt = plan[5];
  out.labels = ['诊断',guide?.steps ? '推演' : plan[1],plan[2],plan[3],transfer ? '迁移' : step.choices ? '辨别' : plan[4],'回想'];
  if (step.phase>0 && step.phase<5) out.label = out.labels[step.phase];
  if (out.trial) out.label='先试后学';
  if (step.kind==='worked' && guide?.steps) {
    out.label = '分步推演';
    out.guide = guide.steps;
    out.predict = familiar;
  } else if (step.kind==='explain') {
    out.prompt = guide?.ask || ('「'+safeTitle(card)+'」'+plan[5]);
    out.reference = guide?.check || card.back;
  } else if (step.kind==='complete') {
    if (track==='recite') {
      const lines = card.back.split(/\n+/).filter(Boolean);
      if (lines.length>1) out.steps = lines.map(text=>({text}));
    } else if (guide?.steps) out.steps=guide.steps.map(([,text])=>({text}));
    const n = out.steps.length;
    if (n) {
      out.maskAt = (track==='recite' || familiar) ? n-1 : Math.min(1,n-1);
      out.hideTail = track==='recite' && familiar && n>2 ? Math.ceil(n/2) : out.maskAt;
      out.prompt = card.front+' '+({recite:'续出缺失的原文。',procedure:'补出缺失操作或结果。',reasoning:'补出关键推理。',language:'还原缺失表达。',practice:'补全判断或行动。',concept:'补全关键内容。'})[track];
    }
  } else if (step.kind==='discriminate') {
    if (transfer) Object.assign(out,{choices:null,label:'迁移检验',prompt:transfer[0],reason:transfer[1],transfer:true});
    else if (!step.choices) Object.assign(out,{prompt:card.front+' '+plan[6],reason:card.back});
  }
  return out;
}


function constructStep(card, s, peers, phase, ctx) {
  const p = Math.max(0, Math.min(PHASE_LABELS.length - 1, Number(phase) || 0));
  const label = PHASE_LABELS[p];
  let out;
  if (p === 0) {
    out = {
      kind: 'diagnose',
      prompt: '现在能独立说清这个知识点吗？',
      steps: [], maskAt: -1, choices: null, correct: -1, reference: '', reveal: '',
      reason: ''
    };
  } else if (p === 1) {
    out = Object.assign({ kind: 'worked', prompt: card.front || safeTitle(card), steps: workedSteps(card), maskAt: -1, choices: null, correct: -1, reference: '', reveal: '' },
      { reason: '' });
  } else if (p === 2) {
    const e = explainStep(card);
    out = Object.assign({ kind: 'explain', steps: [], maskAt: -1, choices: null, correct: -1, reveal: '' }, e,
      { reason: '提示必须具体、要求外显回答、并给参考反馈；空泛输入框不算自我解释。' });
  } else if (p === 3) {
    out = completeStep(card, null, peers);
  } else if (p === 4) {
    out = discriminateStep(card, null, peers);
  } else {
    out = independentStep(card, null, ctx && ctx.reveal);
  }
  out.phase = p;
  out.label = label;
  return out;
}

// ---------------- 本地读写（只落 localStorage） ----------------

function constructRead() {
  try {
    const raw = localStorage.getItem(CONSTRUCT_KEY);
    const o = raw ? JSON.parse(raw) : null;
    if (o && o.v === 1 && o.bySubject && typeof o.bySubject === 'object') return o;
  } catch (e) {}
  return constructStateEmpty();
}
function constructSave(state) {
  try { localStorage.setItem(CONSTRUCT_KEY, JSON.stringify(state || constructStateEmpty())); return true; }
  catch (e) { return false; }
}
function constructModeFor(sid) { return modeOf(constructRead(), sid); }

/** 侧效应包装：读 → 幂等建立会话 → 仅在变化时写回，返回最新状态。 */
function constructEnsure(sid, seedIds, t) {
  const st = constructRead();
  const next = ensureSession(st, sid, seedIds, t);
  if (next !== st) constructSave(next);
  return next;
}

// ===== BEGIN TESTABLE construct helpers =====
// 单测（tests/construct.test.mjs）直接导入：建构路径的纯函数与状态迁移在此封闭可验。
export {
  CONSTRUCT_KEY, INDEPENDENT_TARGET, FAIL_LIMIT, PHASE_LABELS, STAGE_KEYS,
  constructStateEmpty, subjectState, updateSubject, newCardRec, cardRec, updateCard,
  cardDone, modeOf, constructModeOn, setMode, ensureSession, diagnoseCard,
  advanceCard, advanceSession, focusChapter, constructRoute, prioritizeConstruct, progressOf, graduateEligible, graduate, resetSession,
  workedSteps, explainStep, completeStep, constructPeers, discriminateStep, independentStep, constructStep, teachingTrack, teachingStep,
  constructRead, constructSave, constructModeFor, constructEnsure
};
// ===== END TESTABLE construct helpers =====
