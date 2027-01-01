/*
 * src/queues.mjs —— R4 双队列：激活队列（高优先级） + 普通队列（现有调度）
 *
 * 依据 docs/features/QUEUES.md：
 *   - 激活队列**无条件高优先级**，普通队列在其清空后自然接续；不设占比上限 / 冷却 / 容量上限。
 *   - 队列内部按 weight（新近错题 > 依赖入度 > 真题频次 > 自选）降序、同级 addedAt 升序。
 *   - 普通队列排序：到期优先 → 预测保留度升序 → 同章/同模板交错打散 → **同级先易后难**（tiebreaker，非主序）。
 *   - 新状态**只落本地**，不进 DB.cards / 云同步载荷 / FSRS 输入。
 *
 * 单一路径：没有激活队列数据时函数原样返回普通队列，不产生「两套调度」。
 */
const ACTIVE_KEY = 'athena_active_queue_v1';
const CAUSE_KEY = 'athena_wrong_cause_v1';

// 来源权重（§11.2 已裁定顺序）
// foundation / exam 只保留数值供旧存档读取：两条路径已停用（T232），
// 重排时会把存量条目一并清出，新队列只由 wrong / importance / user 组成。
const SOURCE_WEIGHT = { wrong: 4, importance: 3, foundation: 3, exam: 2, user: 1 };
const DISABLED_SOURCES = ['foundation', 'exam'];
const FOUNDATION_SEED_LIMIT = 24; // 旧基础性卡路径的天花板（仅纯函数测试保留）

/**
 * 重点队列排序：来源权重 > **重要度降序** > 入队先后 > id。
 * starOf 可选（不传时行为与旧版一致，测试与旧调用不受影响）：
 * 同一来源权重下（例如都是从重要度路径进来的 147 张），之前完全按 addedAt，
 * 等于把「重要度排序」在入队那一刻就丢了——5★ 和 3★ 混在一起按入队次序排。
 */
function activeQueueSort(items, starOf) {
  return (items || []).slice().sort(function (a, b) {
    if (b.weight !== a.weight) return b.weight - a.weight;
    if (typeof starOf === 'function') {
      const sa = starOf(a.id) || 0, sb = starOf(b.id) || 0;
      if (sb !== sa) return sb - sa;
    }
    return (a.addedAt || 0) - (b.addedAt || 0) || String(a.id).localeCompare(String(b.id));
  });
}

function queueStateEmpty() { return { v: 1, bySubject: {} }; }

function queueSubject(state, sid) {
  const s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  return s.bySubject[sid] || { seeded: false, items: [] };
}

/** 纯函数：加入激活队列；同 id 只保留一条，weight 取较大者。 */
function queueAdd(state, sid, item) {
  const s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  const sub = Object.assign({}, queueSubject(s, sid));
  const items = (sub.items || []).slice();
  const at = items.findIndex(function (x) { return x.id === item.id; });
  const next = {
    id: item.id,
    source: item.source || 'user',
    weight: Number(item.weight != null ? item.weight : (SOURCE_WEIGHT[item.source] || 1)),
    addedAt: Number(item.addedAt) || 0,
    from: item.from || ''
  };
  if (at >= 0) {
    const old = items[at];
    items[at] = Object.assign({}, old, next, {
      weight: Math.max(old.weight || 0, next.weight),
      from: next.from || old.from || ''
    });
  } else items.push(next);
  sub.items = activeQueueSort(items);
  const bySubject = Object.assign({}, s.bySubject);
  bySubject[sid] = sub;
  return { v: 1, bySubject: bySubject };
}

/** 纯函数：学完即出队。 */
function queueRemove(state, sid, id) {
  const s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  const sub = Object.assign({}, queueSubject(s, sid));
  sub.items = (sub.items || []).filter(function (x) { return x.id !== id; });
  const bySubject = Object.assign({}, s.bySubject);
  bySubject[sid] = sub;
  return { v: 1, bySubject: bySubject };
}

/** 纯函数：首次为某科预置 A3/A4 基础性卡（只在未 seeded 时执行，避免每次会话灌满）。 */
function queueSeed(state, sid, candidates, limit, t) {
  const s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  const sub = queueSubject(s, sid);
  if (sub.seeded) return s;
  let out = s;
  (candidates || []).slice(0, limit || FOUNDATION_SEED_LIMIT).forEach(function (c, i) {
    const id = Array.isArray(c) ? c[0] : c.id;
    const score = Array.isArray(c) ? c[1] : c.score;
    if (!id) return;
    out = queueAdd(out, sid, {
      id: id, source: 'foundation', weight: SOURCE_WEIGHT.foundation,
      addedAt: (Number(t) || 0) + i
    });
  });
  const bySubject = Object.assign({}, out.bySubject);
  const seeded = Object.assign({}, bySubject[sid], { seeded: true });
  bySubject[sid] = seeded;
  return { v: 1, bySubject: bySubject };
}

/** 重要度阈值：prefGet('importanceThreshold')（1–5），0 表示关闭该路径，缺省 4。
 *  走偏好作用域（本课 / 全局），设置页切到全局后对所有科目共用同一份值。 */
function importanceThreshold() {
  var raw = null;
  try { raw = (typeof prefGet === 'function') ? prefGet('importanceThreshold') : null; } catch (e) {}
  if (raw == null && typeof DB !== 'undefined' && DB.settings) raw = DB.settings.importanceThreshold;
  // 注意 Number(null) === 0：不先挡掉空值，缺省会被当成「关闭该路径」，
  // 重点队列直接空掉（node 测试环境与首次加载都可能走到这里）。
  if (raw == null || raw === '') return 4;
  var v = Number(raw);
  if (!isFinite(v)) return 4;
  return Math.max(0, Math.min(5, Math.round(v)));
}

/** 按重要度阈值取本科目高分卡（已按分数降序）。
 *  不设数量上限：队列按进入路径自然扩展——阈值定的是「多重要才算重点」，
 *  而不是「重点只留 N 张」。' */
function queueImportanceIds(sid, threshold) {
  var I = (typeof window !== 'undefined' && window.IMPORTANCE) || null;
  var s = I && I.subjects && I.subjects[sid];
  if (!s || !s.cards || !threshold) return [];
  return Object.keys(s.cards)
    .filter(function (id) { return s.cards[id].k >= threshold; })
    .sort(function (a, b) { return s.cards[b].s - s.cards[a].s || String(a).localeCompare(String(b)); });
}

/**
 * 纯函数：按重要度重算某科 source === 'importance' 的条目。
 * 只替换 importance 条目，user / wrong / exam / foundation 原样保留；
 * addedAt 取 base - 1000 + i，使高重要度卡排在同为 weight 3 的 foundation 之前。
 */
function queueReseedImportance(state, sid, ids, t, sig) {
  var s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  var sub = queueSubject(s, sid);
  var kept = (sub.items || []).filter(function (x) { return x.source !== 'importance'; });
  var keptIds = {};
  kept.forEach(function (x) { keptIds[x.id] = true; });
  var base = Number(t) || 0;
  var items = kept.slice();
  (ids || []).forEach(function (id, i) {
    if (!id || keptIds[id]) return;
    items.push({ id: id, source: 'importance', weight: SOURCE_WEIGHT.importance, addedAt: base - 1000 + i, from: '' });
  });
  var bySubject = Object.assign({}, s.bySubject);
  var nextSub = { items: activeQueueSort(items) };
  if (sig !== undefined) { nextSub.seeded = true; nextSub.seededSig = normSig(sig); }
  bySubject[sid] = Object.assign({}, sub, nextSub);
  return { v: 1, bySubject: bySubject };
}

/** 纯函数：把「达到重要度阈值但还不在队列里」的卡补进来，只增不删。
 *  与 queueReseedImportance 的区别：那个会先清空所有 importance 条目再重灌（全量重排），
 *  这个只补缺（增量）。用于「签名没变但队列缺人」的场景——典型是用户手动移出过、
 *  或者旧版本算法覆盖不到、新版本算出来的卡还没进来。 */
function queueTopUpImportance(state, sid, ids, t, skipIds) {
  var s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  var sub = queueSubject(s, sid);
  var have = {};
  (sub.items || []).forEach(function (x) { have[x.id] = true; });
  var skip = skipIds || {};
  var base = Number(t) || 0;
  var add = [];
  (ids || []).forEach(function (id) {
    if (!id || have[id] || skip[id]) return;
    add.push(id);
  });
  if (!add.length) return state;
  var items = (sub.items || []).slice();
  add.forEach(function (id, i) {
    items.push({ id: id, source: 'importance', weight: SOURCE_WEIGHT.importance, addedAt: base - 1000 + i, from: '' });
  });
  var bySubject = Object.assign({}, s.bySubject);
  bySubject[sid] = Object.assign({}, sub, { items: items });
  return { v: 1, bySubject: bySubject };
}

/** 纯函数：把已停用来源（foundation / exam）的存量条目清出，其余原样保留。
 *  没有任何可清条目时返回原对象，调用方据此判断是否需要落盘。 */
function queueDropSources(state, sid, sources) {
  var s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  var sub = queueSubject(s, sid);
  var items = sub.items || [];
  var kept = items.filter(function (x) { return (sources || []).indexOf(x.source) < 0; });
  if (kept.length === items.length) return state;
  var bySubject = Object.assign({}, s.bySubject);
  bySubject[sid] = Object.assign({}, sub, { items: kept });
  return { v: 1, bySubject: bySubject };
}

/** 签名归一：把 undefined/null 统一成空串，供 seededSig 与精简表 relSig 比对。 */
function normSig(sig) { return sig == null ? '' : String(sig); }

/**
 * 纯函数：按候选可信度挑选「基础性卡」。
 *   · 只认有证据（score > 0）的候选，按分数降序；无候选返回空数组（无候选不预置）；
 *   · 置信度门槛：只保留与榜首同量级（≥ 榜首 1/8）的候选，弱证据卡不硬排；
 *   · 数量 N 由候选规模决定（小池全取、大池按平方根收敛），FOUNDATION_SEED_LIMIT 仅作
 *     绝对天花板，不再是固定截断，也绝不把队列补齐到固定数量。
 */
function queueFoundationCandidates(candidates) {
  const scored = (candidates || []).map(function (c) {
    const id = Array.isArray(c) ? c[0] : (c && c.id);
    const score = Number(Array.isArray(c) ? c[1] : (c && c.score)) || 0;
    return { id: id, score: score };
  }).filter(function (x) { return x.id && x.score > 0; })
    .sort(function (a, b) { return b.score - a.score || String(a.id).localeCompare(String(b.id)); });
  if (!scored.length) return [];
  const floor = Math.max(1, Math.ceil(scored[0].score / 8));
  const credible = scored.filter(function (x) { return x.score >= floor; });
  const byScale = Math.min(credible.length, Math.max(6, Math.round(Math.sqrt(credible.length) * 3)));
  const cap = Math.min(FOUNDATION_SEED_LIMIT, byScale);
  return credible.slice(0, cap).map(function (x) { return [x.id, x.score]; });
}

/**
 * 纯函数：按最新候选重算某科 foundation 来源条目（可随时根据标签更新触发，供 node 单测）。
 *   · 只替换 source === 'foundation' 的条目；user / wrong / exam 手动条目原样保留；
 *   · 已手动加入的 id 不再以 foundation 身份覆盖（用户显式选择优先，不重复、不降权）；
 *   · 候选按可信度截断（queueFoundationCandidates），无候选时不预置任何 foundation 条目；
 *   · 记录 seededSig，供 activeQueueEnsure 与精简表 relSig 比对判断精简表是否过期。
 * 权重沿用 SOURCE_WEIGHT.foundation，队列内排序 / 合并等既有行为不变。
 */
function queueReseedFoundation(state, sid, candidates, sig, t) {
  const s = (state && state.v === 1 && state.bySubject) ? state : queueStateEmpty();
  const sub = queueSubject(s, sid);
  const kept = (sub.items || []).filter(function (x) { return x.source !== 'foundation'; });
  const keptIds = {};
  kept.forEach(function (x) { keptIds[x.id] = true; });
  const picked = queueFoundationCandidates(candidates);
  const base = Number(t) || 0;
  const items = kept.slice();
  let n = 0;
  picked.forEach(function (c) {
    if (keptIds[c[0]]) return;
    items.push({
      id: c[0], source: 'foundation', weight: SOURCE_WEIGHT.foundation,
      addedAt: base + n, from: ''
    });
    n++;
  });
  const bySubject = Object.assign({}, s.bySubject);
  bySubject[sid] = Object.assign({}, sub, {
    seeded: true, seededSig: normSig(sig), items: activeQueueSort(items)
  });
  return { v: 1, bySubject: bySubject };
}

/** 纯函数：取当前学科激活队列的 id（过滤已不存在的卡），已按 weight/addedAt 排好。 */
function queueIds(state, sid, validIds) {
  const valid = validIds ? new Set(validIds) : null;
  const starOf = (typeof importanceStarOf === 'function')
    ? function (id) { return importanceStarOf(id, sid) || 0; }
    : null;
  return activeQueueSort(queueSubject(state, sid).items || [], starOf)
    .filter(function (x) { return !valid || valid.has(x.id); })
    .map(function (x) { return x.id; });
}

/**
 * T190 第 5 条：任何一次队列重排之后，都要把重点队列成员恢复到待学区最前。
 * buildSession 的 mergeQueues 只管「建会话那一刻」；surfaceDue（每次渲染都跑，
 * 会把到期卡吸回队首）、reorderQueue（按会话重新分组）都会把重点卡挤到后面，
 * 于是「无条件高优先级」只在第一次打开时成立。这里做成纯函数，供三处共同调用。
 * 已学区（下标 < start）一律不动；待学区内按 activeIds 自身的权重顺序排列。
 */
function prioritizeActive(deck, activeIds, start) {
  const cur = (deck || []).slice();
  const ids = (activeIds || []).filter(Boolean);
  if (!ids.length) return cur;
  const from = Math.max(0, Math.min(start | 0, cur.length));
  const rank = {};
  ids.forEach(function (id, i) { if (!(id in rank)) rank[id] = i; });
  const head = cur.slice(0, from);
  const hot = [], rest = [];
  cur.slice(from).forEach(function (id) {
    if (Object.prototype.hasOwnProperty.call(rank, id)) hot.push(id);
    else rest.push(id);
  });
  hot.sort(function (a, b) { return rank[a] - rank[b]; });
  return head.concat(hot, rest);
}

/** 纯函数：两队列合并——激活队列无条件在前，普通队列去重后接续。 */
function mergeQueues(activeIds, normalIds) {
  const a = (activeIds || []).slice();
  const seen = {};
  a.forEach(function (id) { seen[id] = true; });
  const rest = (normalIds || []).filter(function (id) { return !seen[id]; });
  return a.concat(rest);
}

/**
 * T189 第 6 条：把「其它页面刚写入本地重点队列」的成员增量同步进当前学习队列。
 * 错题页评分、浏览页自选等入口不会走 buildSession()，若只在开会话时读一次队列，
 * 入队就只在本地状态里生效、界面与待学顺序都看不出变化。
 *
 * 规则：只处理相对上次签名新增的成员；已学区（下标 < at）与正在作答的卡片不动，
 * 新增卡一律顶到「下一张」，原本排在待学区后半段的也一并提前；不重复、不重建整条队列。
 * 返回 { deck, sig, changed }，纯函数，不碰 localStorage 与 DOM。
 */
function syncActiveIntoDeck(deck, pos, frontier, activeIds, prevSig) {
  const ids = (activeIds || []).slice();
  const sig = ids.join('|');
  const cur = (deck || []).slice();
  if (sig === prevSig) return { deck: cur, sig: sig, changed: false };
  const prev = prevSig ? String(prevSig).split('|') : [];
  const fresh = ids.filter(function (id) { return prev.indexOf(id) < 0; });
  const at = Math.max(frontier | 0, (pos | 0) >= (frontier | 0) ? (pos | 0) + 1 : (frontier | 0));
  const movable = fresh.filter(function (id) {
    const i = cur.indexOf(id);
    return i < 0 || i >= at;
  });
  if (!movable.length) return { deck: cur, sig: sig, changed: false };
  const next = cur.slice(0, at).concat(movable, cur.slice(at).filter(function (id) {
    return movable.indexOf(id) < 0;
  }));
  return { deck: next, sig: sig, changed: true };
}

/** 保留度分档（低 → 高），供普通队列分层；低档先做，避免最危险的卡被挤到会话末尾。 */
function retentionBand(pct) {
  const p = Number(pct) || 0;
  if (p < 40) return 0;
  if (p < 70) return 1;
  return 2;
}

/** 纯函数：同一档内的排序——到期优先 → 保留度升序 → 同级先易后难（星标低者先）。 */
function normalQueueCompare(a, b, ctx) {
  const c = ctx || {};
  const da = c.dueOf ? c.dueOf(a) : 0, db = c.dueOf ? c.dueOf(b) : 0;
  if (da !== db) return da - db;
  // 同一天到期时：重要度高的先做（重要卡多拖一天代价最大），重要度相同再看掌握度低的先做
  const sa = c.starOf ? c.starOf(a) : 0, sb = c.starOf ? c.starOf(b) : 0;
  if (sb !== sa) return sb - sa;
  const ma = c.masteryOf ? c.masteryOf(a) : 0, mb = c.masteryOf ? c.masteryOf(b) : 0;
  return ma - mb;
}

// ---------------- 本地状态（只落 localStorage） ----------------

function activeQueueRead() {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY);
    const o = raw ? JSON.parse(raw) : null;
    if (o && o.v === 1 && o.bySubject && typeof o.bySubject === 'object') return o;
  } catch (e) {}
  return queueStateEmpty();
}

function activeQueueSave(state) {
  try { localStorage.setItem(ACTIVE_KEY, JSON.stringify(state || queueStateEmpty())); return true; }
  catch (e) { return false; }
}

/** 读取内联精简表的某科候选与 REL 签名；读不到（旧缓存 / Node）返回 null 降级。 */
function activeCandidateTable(sid) {
  try {
    const root = (typeof window !== 'undefined') ? window.LINK_CANDIDATES : null;
    const m = root && root.v === 1 && root.subjects && root.subjects[sid];
    if (m && Array.isArray(m.aQueue)) return { aQueue: m.aQueue, relSig: m.relSig };
  } catch (e) {}
  return null;
}

/** 重要度表的签名：张数 + 最高分。表重算后（增删卡 / 改算法）签名就变。
 *  没有关系精简表的 25 科只有这一路签名，用它判断「要不要重排」。 */
/** 重要度算法本身的签名：数据版本 + 各类型权重表。
 *  只用于判断「是不是换了算法」——换了就把「用户手动移出」的记录一并作废，
 *  让新算法重新决定谁该在队列里（用户要的正是「新版本应恢复」）。 */
function importanceAlgoSig() {
  try {
    const I = (typeof window !== 'undefined') ? window.IMPORTANCE : null;
    if (!I) return '';
    return String(I.v || 0) + '|' + JSON.stringify(I.weightsByGroup || {});
  } catch (e) { return ''; }
}

const OPTOUT_KEY = 'athena_active_optout_v1';

/** 用户手动「移出重点」的记录：只有这些卡不会被自动补齐灌回来。 */
function activeOptoutRead() {
  try {
    const o = JSON.parse(localStorage.getItem(OPTOUT_KEY) || 'null');
    if (o && o.v === 1 && o.bySubject) return o;
  } catch (e) {}
  return { v: 1, algo: importanceAlgoSig(), bySubject: {} };
}

function activeOptoutSave(st) {
  try { localStorage.setItem(OPTOUT_KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
}

function activeOptoutSet(sid, id, on) {
  const st = activeOptoutRead();
  const algo = importanceAlgoSig();
  if (algo && st.algo !== algo) { st.algo = algo; st.bySubject = {}; }
  const sub = st.bySubject[sid] || {};
  if (on) sub[id] = 1; else delete sub[id];
  st.bySubject[sid] = sub;
  activeOptoutSave(st);
  return st;
}

function importanceSig(sid) {
  try {
    const I = (typeof window !== 'undefined') ? window.IMPORTANCE : null;
    const s = I && I.subjects && I.subjects[sid];
    if (!s || !s.cards) return '';
    return 'imp:' + s.n + ':' + s.m + (s.inputHash ? ':' + s.inputHash : '');
  } catch (e) { return ''; }
}

/** 某科的预置签名 = 关系表签名 + 重要度表签名。
 *  两者任一变化都要重排：标签变了会影响重要性，重要度重算了更得重排。 */
function seedSigOf(sid, table) {
  const rel = table && table.relSig ? normSig(table.relSig) : '';
  const imp = importanceSig(sid);
  if (!rel) return imp;          // 25 科没有关系精简表，只有重要度签名
  if (!imp) return rel;          // 未加载重要度表时保持旧签名，不至于每次进入都重排
  return rel + '|' + imp;
}

/**
 * 首次进入某科重算重点队列：只由「重要度阈值」预置（foundation / exam 已停用）。
 * 以前没有关系精简表的科目直接 return，导致那 25 科的重点队列永远是空的；
 * 现在只要该科有重要度表就预置，签名用重要度表自身（T237）。
 * 任何一次进入都顺手清掉旧存档里的 foundation / exam 条目。
 */
function activeQueueEnsure(sid, t) {
  const raw = activeQueueRead();
  let st = queueDropSources(raw, sid, DISABLED_SOURCES);
  const sig = seedSigOf(sid, activeCandidateTable(sid));
  if (!sig) { if (st !== raw) activeQueueSave(st); return st; }
  const ids = queueImportanceIds(sid, importanceThreshold());
  const sub = queueSubject(st, sid);
  const now = t || Date.now();
  // 算法换了（重要度数据 / 权重表变更）：作废「手动移出」的记录，让新算法重新判定。
  let opt = activeOptoutRead();
  const algo = importanceAlgoSig();
  if (algo && opt.algo !== algo) {
    opt = { v: 1, algo: algo, bySubject: {} };
    activeOptoutSave(opt);
  }
  const skip = (opt.bySubject && opt.bySubject[sid]) || {};
  if (sub.seeded && normSig(sub.seededSig) === normSig(sig)) {
    // 签名没变也要补齐：达到阈值但缺席的卡（旧版本没覆盖到、或用户移出后又改了阈值）
    const topped = queueTopUpImportance(st, sid, ids, now, skip);
    if (topped !== st) { activeQueueSave(topped); return topped; }
    if (st !== raw) activeQueueSave(st);
    return st;
  }
  const next = queueReseedImportance(st, sid, ids.filter(id => !skip[id]), now, sig);
  activeQueueSave(next);
  return next;
}

/**
 * 运行时入口：阈值改变或用户主动重排时调用。
 * 与 activeQueueEnsure 同一口径：清掉已停用来源，只按重要度重算。
 */
function activeQueueReseed(sid, t) {
  const raw = activeQueueRead();
  const st = queueDropSources(raw, sid, DISABLED_SOURCES);
  const sig = seedSigOf(sid, activeCandidateTable(sid));
  if (!sig) { if (st !== raw) activeQueueSave(st); return st; }
  const opt = activeOptoutRead();
  const skip = opt.algo === importanceAlgoSig() && opt.bySubject[sid] || {};
  const ids = queueImportanceIds(sid, importanceThreshold()).filter(id => !skip[id]);
  const next = queueReseedImportance(st, sid, ids, t || Date.now(), sig);
  activeQueueSave(next);
  return next;
}

// ---------------- R5：错因的本地记录（供下次提问方式定向） ----------------
// 只记「哪张卡、因哪道题、什么错因」，不进 DB / 云同步 / FSRS 输入。
// 错题补卡仅在本机排一次。以真实评分时间判断完成，换日后未做的仍保留。
function repairKey(sid = currentSubjectId) { return 'athena_repair_v1_' + sid; }
function repairReviewed(id, now, db = DB) {
  const c = db.cards[id];
  return !!c && (c.lastR >= dayStart(now) || db.log?.detail?.[todayStr()]?.[id] > 0);
}
function repairRead(sid = currentSubjectId, db = DB) {
  try {
    const rows = JSON.parse(localStorage.getItem(repairKey(sid)) || '[]');
    if (!Array.isArray(rows)) return [];
    const now = Date.now();
    return rows.filter(row => row && typeof row.id === 'string' && Number.isFinite(row.at)
      && db.cards[row.id] && !repairReviewed(row.id, now, db) && !(db.cards[row.id].lastR >= row.at));
  } catch { return []; }
}
// 只补计原本未到期的复习卡。已到期和短步卡继续走各自的统计口径。
function repairExtraCount(sid, db, active, now) {
  return repairRead(sid,db).filter(({id}) => (!active || active[id])
    && db.cards[id].state === 'review' && db.cards[id].due > now).length;
}
function repairWrite(rows, sid = currentSubjectId) {
  try {
    localStorage.setItem(repairKey(sid), JSON.stringify(rows));
    return true;
  } catch {
    warnStorageFailure();
    return false;
  }
}
// 主动查阅没有错题和评分。首次跨科查看时，目标学科可能尚未初始化新卡。
function repairFromTrace(sid, db, id, preview = false) {
  const now = Date.now();
  if (repairReviewed(id, now, db)) return '今日已复习';
  const view = db.cards[id] ? db : {cards:{[id]:{}},log:db.log};
  if (repairRead(sid,view).some(row=>row.id===id)) return '已加入临时补卡';
  if (preview) return '';
  const rows = JSON.parse(localStorage.getItem(repairKey(sid)) || '[]');
  if (!Array.isArray(rows)) throw Error('临时补卡格式无效');
  const next = rows.filter(row=>row.id!==id);
  next.push({id,at:now,cause:'trace'});
  if (!repairWrite(next,sid)) throw Error('临时补卡保存失败');
  return '已加入临时补卡';
}
function repairAdd(ids, wid, rating) {
  const result = { queued: [], already: [], reviewed: [] };
  if (rating !== 0 && rating !== 1) return result;
  const now = Date.now();
  const rows = new Map(repairRead().map(row => [row.id,row]));
  const valid = new Set(DATA.map(f=>f.id));
  for (const id of new Set(ids)) {
    if (!valid.has(id) || !card(id)) continue;
    if (repairReviewed(id,now)) { result.reviewed.push(id); continue; }
    (rows.has(id) ? result.already : result.queued).push(id);
    rows.set(id,{id, wid, at:now, cause:wrongCauseOf(rating)});
  }
  if ((result.queued.length || result.already.length) && !repairWrite([...rows.values()])) {
    result.queued = [];
    result.failed = true;
  }
  return result;
}
function repairTake(id) {
  const rows = repairRead();
  const row = rows.find(item => item.id === id);
  if (row) repairWrite(rows.filter(item => item.id !== id));
  return row;
}
function repairRestore(row) {
  if (!row) return;
  const rows = repairRead();
  if (!rows.some(item=>item.id===row.id)) repairWrite([row,...rows]);
}

function wrongCauseRead() {
  try {
    const o = JSON.parse(localStorage.getItem(CAUSE_KEY) || 'null');
    if (o && o.v === 1 && o.causes && typeof o.causes === 'object') return o;
  } catch (e) {}
  return { v: 1, causes: {} };
}
function wrongCauseSave(rows) {
  try {
    const o = wrongCauseRead();
    (rows || []).forEach(function (row) {
      if (!row || !row.id || !row.cause) return;
      o.causes[row.id] = { cause: row.cause, wid: row.wid || '', t: Date.now() };
    });
    const keys = Object.keys(o.causes);
    if (keys.length > 500) {
      const keep = keys.slice(-500);
      const next = {};
      keep.forEach(function (k) { next[k] = o.causes[k]; });
      o.causes = next;
    }
    localStorage.setItem(CAUSE_KEY, JSON.stringify(o));
    return true;
  } catch (e) { return false; }
}
function wrongCauseFor(id) {
  const e = wrongCauseRead().causes[id];
  return e ? e.cause : null;
}
function wrongCauseClear(id) {
  try {
    const o = wrongCauseRead();
    if (!o.causes[id]) return false;
    delete o.causes[id];
    localStorage.setItem(CAUSE_KEY, JSON.stringify(o));
    return true;
  } catch (e) { return false; }
}

// ---------------- 重点队列可信度：关联入度（口径统一到中央表） ----------------
/**
 * A3 基础性卡候选来自离线 LINK_CANDIDATES，权重沿用 SOURCE_WEIGHT.foundation；
 * 本函数不改变既有队列行为，它把「关联入度」的判定统一到 src/relations.mjs 的
 * 中央元数据表（deprecated 弱边「相关」不计入），供可信度审计与知识网络可视化共用。
 * 浏览器里 relInDegree() 由 relations.mjs 提供；node 独立 import 本模块时中央表
 * 未拼接，退回按 id 计零入度（不影响任何既有排序 / 权重）。
 */
function queueRelInDegree(rel, ids) {
  if (typeof relInDegree === 'function') return relInDegree(rel, ids);
  const out = {};
  (ids || []).forEach(function (id) { out[id] = 0; });
  return out;
}

// ===== BEGIN TESTABLE queue helpers =====
export {
  ACTIVE_KEY, CAUSE_KEY, SOURCE_WEIGHT, FOUNDATION_SEED_LIMIT,
  activeQueueSort, queueAdd, queueRemove, queueSeed, queueIds, queueSubject,
  mergeQueues, prioritizeActive, syncActiveIntoDeck, retentionBand, normalQueueCompare, wrongCauseFor,
  queueRelInDegree,
  normSig, queueFoundationCandidates, queueReseedFoundation, queueDropSources, queueReseedImportance, queueImportanceIds, importanceSig, seedSigOf, importanceAlgoSig, queueTopUpImportance, activeOptoutRead, activeOptoutSave, activeOptoutSet, OPTOUT_KEY,
  activeCandidateTable, activeQueueEnsure, activeQueueReseed,
  activeQueueRead, activeQueueSave
};
// ===== END TESTABLE queue helpers =====
