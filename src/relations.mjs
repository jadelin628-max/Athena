// 只存依赖方 → 基础、应用场景 → 所用知识。辨析为对称关系。
const REL_TAG_META = {
  '前置': { symmetric:false, directed:true, discrim:false, prereq:true, suggest:true, vizColor:'#d1495b', label:'前置', desc:'理解本卡必须先理解的知识' },
  '辨析': { symmetric:true, directed:false, discrim:true, prereq:false, suggest:true, vizColor:'#2f6fb0', label:'辨析', desc:'相似情境下需要区分的知识' },
  '应用': { symmetric:false, directed:true, discrim:false, prereq:false, suggest:true, vizColor:'#d99a2b', label:'应用', desc:'本卡使用的原理或方法' }
};

// 只读兼容。旧自建卡的「同类」由用户主动选择，含义沿用旧版「同类辨析」。
// 无法推断的旧标签保留在原始备份和 DB 中，只在详情中供查阅。
const REL_TAG_ALIAS = { '同类':'辨析', '对比':'辨析', '方法':'应用', '理论':'应用', '工具':'应用', '来源':'应用' };
function normalizeTag(tag) {
  if (isKnownTag(tag)) return { tag, note:null };
  return { tag:Object.hasOwn(REL_TAG_ALIAS,tag) ? REL_TAG_ALIAS[tag] : null, note:String(tag ?? '') };
}

function activeRelations(raw, ids) {
  const valid = new Set(ids);
  const out = Object.create(null);
  for (const [from, list] of Object.entries(raw || {})) {
    if (!valid.has(from) || !Array.isArray(list)) continue;
    const rows = out[from] = [];
    for (const edge of list) {
      if (!edge || edge.to === from || !valid.has(edge.to)) continue;
      const {tag} = normalizeTag(edge.tag);
      if (!tag || rows.some(e=>e.to===edge.to && e.tag===tag)) continue;
      rows.push({...edge, tag});
    }
  }
  return mirrorEdges(out,valid);
}

// 仅供详情查看。按当前关系表缓存反向索引，换科或重载覆盖时自动失效。
// 同一对象只显示一次，反向标签不回写 REL，也不作为排队依据。
const relationViews = new WeakMap();
function relationIndex(rel, id) {
  if (!relationViews.has(rel)) {
    const index = new Map();
    function link(from, to, label) {
      if (!index.has(from)) index.set(from, new Map());
      const rows = index.get(from);
      if (!rows.has(to)) rows.set(to, new Set());
      rows.get(to).add(label);
    }
    for (const [from, edges] of Object.entries(rel)) {
      for (const {to, tag} of edges) {
        if (!isKnownTag(tag)) continue;
        link(from, to, tag === '应用' ? '使用' : tag);
        link(to, from, tag === '前置' ? '后继' : tag === '应用' ? '用于' : tag);
      }
    }
    relationViews.set(rel, index);
  }
  return relationViews.get(rel).get(id) || new Map();
}

function relationNeighbors(rel, id) {
  return Array.from(relationIndex(rel,id), ([to, labels]) =>
    ({to, label:Array.from(labels).join('、')}));
}

function isKnownTag(tag) {
  return Object.prototype.hasOwnProperty.call(REL_TAG_META, tag);
}

/** 取 tag 元数据；未知返回 null。 */
function tagMeta(tag) {
  return isKnownTag(tag) ? REL_TAG_META[tag] : null;
}

function isSymmetricTag(tag) {
  const m = REL_TAG_META[tag];
  return !!(m && m.symmetric);
}

/** 是否参与辨析聚类：必须 symmetric && discrim，规则与 interleave.mjs 既有口径一致。 */
function isDiscrimTag(tag) {
  const m = REL_TAG_META[tag];
  return !!(m && m.symmetric && m.discrim);
}

function discrimTagMap() {
  const out = {};
  Object.keys(REL_TAG_META).forEach(function (t) {
    if (isDiscrimTag(t)) out[t] = 1;
  });
  return out;
}

/** 是否先修关系（browse.mjs 拓扑分层）。 */
function isPrereqTag(tag) {
  const m = REL_TAG_META[tag];
  return !!(m && m.prereq);
}

/** 错题页「关联建议清单」所用 tag 集合（口径由本表 suggest 字段生成）。 */
function relSuggestTags() {
  return Object.keys(REL_TAG_META).filter(function (t) {
    const m = REL_TAG_META[t];
    return m.suggest;
  });
}

function relSuggestRegex() {
  return new RegExp('^(?:' + relSuggestTags().join('|') + ')$');
}

function relTagOptions() {
  return Object.keys(REL_TAG_META);
}

// ---------------- 纯函数：mirrorEdges ----------------

/**
 * 给所有对称 tag 的边补镜像（A→B 存在、B→A 缺失时补 B→A），不改入参、不落盘。
 * 幂等：已存在反向边则跳过；自引用、悬空目标、旧弱边一律不补。
 * 补出的镜像边带 src:'mirror'，标明它是零编造的对称补全，便于审计与回滚。
 * 可选 ids（DATA 的 id 集合）：传入后只给两端都在 ids 内的边补镜像，
 * 避免把悬空引用「镜像」出新的悬空 key；不传时按纯对称化处理（单测用）。
 */
function mirrorEdges(rel, ids) {
  const valid = ids ? new Set(ids) : null;
  const src = rel || {};
  const out = Object.create(null);
  Object.keys(src).forEach(function (k) {
    const arr = Array.isArray(src[k]) ? src[k] : [];
    out[k] = arr.map(function (e) { return Object.assign({}, e); });
  });
  const hasEdge = function (from, to, tag) {
    const arr = out[from];
    if (!Array.isArray(arr)) return false;
    return arr.some(function (e) { return e && e.to === to && e.tag === tag; });
  };
  Object.keys(src).forEach(function (from) {
    const arr = Array.isArray(src[from]) ? src[from] : [];
    arr.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      const to = e.to, tag = e.tag;
      if (!isSymmetricTag(tag)) return;
      if (typeof to !== 'string' || !to || to === from) return;
      if (valid && (!valid.has(from) || !valid.has(to))) return;
      if (hasEdge(to, from, tag)) return;
      // 目标原本若无 REL key 也补：A→B 这条边本就存在，补 B→A 只是对称化，
      // 让「有入边却无出边」的卡也拿到出边，零编造、不凭空造卡。
      if (!Array.isArray(out[to])) out[to] = [];
      out[to].push({ ...e, to: from, src: 'mirror' });
    });
  });
  return out;
}

// ---------------- 纯函数：validateRel ----------------

/**
 * 校验 REL：禁自引用、悬空引用、白名单外 tag；可选（默认开启）`前置` 成环检测。
 * ids 为唯一真源（DATA 的 id 集合）。返回 { ok, errors:[{type, from, to, tag, ...}] }。
 * 存量 `前置` 互指环由 browse.mjs 的 Tarjan 收成同层兼容，调用方如需容忍可传
 * { checkPrereqCycle:false }（数据补全脚本与全库单测据此区分「历史环」与「新增边」）。
 */
function validateRel(rel, ids, opts) {
  const o = opts || {};
  const idSet = new Set(ids || []);
  const errors = [];
  const src = rel || {};
  Object.keys(src).forEach(function (from) {
    if (!idSet.has(from)) errors.push({ type: 'dangling-from', from: from });
    const arr = src[from];
    if (!Array.isArray(arr)) { errors.push({ type: 'not-array', from: from }); return; }
    const seen = new Set();
    arr.forEach(function (e, i) {
      if (!e || typeof e !== 'object') { errors.push({ type: 'bad-edge', from: from, index: i }); return; }
      const key = JSON.stringify([e.to,e.tag]);
      if (seen.has(key)) errors.push({type:'duplicate',from,to:e.to,tag:e.tag});
      seen.add(key);
      if (typeof e.tag !== 'string' || !isKnownTag(e.tag)) {
        errors.push({ type: 'unknown-tag', from: from, to: e.to, tag: e.tag, index: i });
      }
      if (e.to === from) errors.push({ type: 'self-ref', from: from, to: e.to, tag: e.tag, index: i });
      if (typeof e.to !== 'string' || !idSet.has(e.to)) {
        errors.push({ type: 'dangling-to', from: from, to: e.to, tag: e.tag, index: i });
      }
    });
  });
  if (o.checkPrereqCycle !== false) {
    // 前置图：from → to（to 是 from 的前置）。Kahn 拓扑，剩余节点即处在环中。
    const indeg = {}, adj = {};
    idSet.forEach(function (id) { indeg[id] = 0; adj[id] = []; });
    Object.keys(src).forEach(function (from) {
      (Array.isArray(src[from]) ? src[from] : []).forEach(function (e) {
        if (!e || e.tag !== '前置' || !isPrereqTag(e.tag)) return;
        const to = e.to;
        if (!idSet.has(to) || !idSet.has(from) || to === from) return;
        adj[to].push(from);      // 前置 to 指向依赖 from
        indeg[from]++;
      });
    });
    const queue = [];
    idSet.forEach(function (id) { if (indeg[id] === 0) queue.push(id); });
    let visited = 0;
    while (queue.length) {
      const u = queue.shift();
      visited++;
      adj[u].forEach(function (v) { if (--indeg[v] === 0) queue.push(v); });
    }
    if (visited < idSet.size) {
      idSet.forEach(function (id) { if (indeg[id] > 0) errors.push({ type: 'prereq-cycle', id: id }); });
    }
  }
  return { ok: errors.length === 0, errors: errors };
}

// ---------------- 纯函数：relStats ----------------

/**
 * 关联图统计：无出边、完全孤立、单向率（有向对缺反向 / 全部有向对）。
 * ids 为唯一真源。返回 { cards, edges, outKeys, noOut, isolated, directedPairs,
 * oneWay, oneWayRate, selfRef, dangling, unknownTags, noOutIds, isolatedIds }。
 */
function relStats(rel, ids) {
  const idList = Array.isArray(ids) ? ids : Object.keys(ids || {});
  const idSet = new Set(idList);
  const src = rel || {};
  const outCount = {}, inCount = {};
  idList.forEach(function (id) { outCount[id] = 0; inCount[id] = 0; });
  let edges = 0, selfRef = 0, dangling = 0, unknownTags = 0;
  const pairSet = new Set(), reverseSet = new Set();
  Object.keys(src).forEach(function (from) {
    const arr = Array.isArray(src[from]) ? src[from] : [];
    outCount[from] = (outCount[from] || 0) + arr.length;
    arr.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      edges++;
      const to = e.to;
      if (to === from) selfRef++;
      if (!idSet.has(to)) dangling++;
      if (typeof e.tag !== 'string' || !isKnownTag(e.tag)) unknownTags++;
      if (idSet.has(to)) inCount[to] = (inCount[to] || 0) + 1;
      if (typeof to === 'string' && to !== from && idSet.has(to)) {
        pairSet.add(from + '\u0000' + to);
        reverseSet.add(to + '\u0000' + from);
      }
    });
  });
  const noOutIds = idList.filter(function (id) { return !outCount[id]; });
  const isolatedIds = idList.filter(function (id) { return !outCount[id] && !inCount[id]; });
  const directedPairs = pairSet.size;
  let oneWay = 0;
  pairSet.forEach(function (p) { if (!reverseSet.has(p)) oneWay++; });
  return {
    cards: idSet.size,
    edges: edges,
    outKeys: Object.keys(src).length,
    noOut: noOutIds.length,
    isolated: isolatedIds.length,
    directedPairs: directedPairs,
    oneWay: oneWay,
    oneWayRate: directedPairs ? oneWay / directedPairs : 0,
    selfRef: selfRef,
    dangling: dangling,
    unknownTags: unknownTags,
    noOutIds: noOutIds,
    isolatedIds: isolatedIds
  };
}

/**
 * 重点队列可信度：以中央表为准统计关联入度，旧弱边（相关）不计入，
 * 白名单外 tag 也不计入。供 queues.mjs / 可视化消费端共用。
 */
function relInDegree(rel, ids) {
  const idList = Array.isArray(ids) ? ids : Object.keys(ids || {});
  const out = {};
  idList.forEach(function (id) { out[id] = 0; });
  Object.keys(rel || {}).forEach(function (from) {
    ((rel || {})[from] || []).forEach(function (e) {
      if (!e || !e.to || !(e.to in out)) return;
      const m = REL_TAG_META[e.tag];
      if (!m) return;
      out[e.to]++;
    });
  });
  return out;
}

// ---------------- 卡片整体类型（节点属性，不是卡片内部的表征槽位） ----------------
// 分类的是「这张卡属于哪一类知识」，用于交错练习的同类判定、知识网络节点着色、
// 以及程序类卡片的识别。它不是内容字段，也不用来生成卡片内容；卡片自带 ctype 优先。
const CARD_TYPES = {
  concept:     { label: '概念 / 定义', vizColor: '#4b8fd0' },
  formula:     { label: '公式 / 恒等式', vizColor: '#2a9d8f' },
  theorem:     { label: '定理 / 性质', vizColor: '#7b5ea7' },
  distinction: { label: '辨析 / 易混', vizColor: '#d1495b' },
  procedure:   { label: '做题程序', vizColor: '#e08a1e' },
  application: { label: '应用 / 题型', vizColor: '#d99a2b' }
};

/** 按标题与检索短语判卡片类型；显式 ctype 优先。规则只做分类，不生成内容。 */
function cardTypeOf(card, metaPhrase) {
  if (card && CARD_TYPES[card.ctype]) return card.ctype;
  const title = String((card && card.title) || '');
  const phrase = String(metaPhrase || '');
  const hay = title + ' ' + phrase;
  if (/辨析|区别|易混|对比|不同|混淆|辨异/.test(hay)) return 'distinction';
  if (/流程|步骤|方法|套路|思路|解法|程序|写法|识别|判定|框架|选型|答题|做题|顺序|策略|判别|套路|通用/.test(hay)) return 'procedure';
  if (/公式|恒等式|表达式|展开式/.test(hay)) return 'formula';
  if (/定理|性质|规律|法则|原理|定律|推论|中值/.test(hay)) return 'theorem';
  if (/应用|题型|情境|场景|实务/.test(hay)) return 'application';
  return 'concept';
}

// ---------------- 重点队列候选：REL 标签关系评分与签名（纯函数，单一真源） ----------------
/**
 * 每科 REL 的确定性签名，供重点队列判断精简表是否已过期。
 * 由「节点数 + 边数 + tag 分布 + 规范边序列」的 FNV-1a 哈希组成；
 * 只依赖 DATA 的 id 集合与 REL 的边（from/to/tag），与对象键序、src/note 溯源字段无关，
 * 因此同一份数据跨次复跑结果稳定，REL 标签一变签名即变。
 * 悬空引用（from 或 to 不在 ids）一律跳过，与候选评分口径一致。
 */
function relSignature(rel, ids) {
  const idList = Array.isArray(ids) ? ids : Object.keys(ids || {});
  const idSet = new Set(idList);
  const src = rel || {};
  const edges = [];
  const tagCount = {};
  Object.keys(src).forEach(function (from) {
    (Array.isArray(src[from]) ? src[from] : []).forEach(function (e) {
      if (!e || !e.to || !idSet.has(from) || !idSet.has(e.to)) return;
      const tag = String(e.tag == null ? '' : e.tag);
      edges.push(from + '>' + e.to + '#' + tag);
      tagCount[tag] = (tagCount[tag] || 0) + 1;
    });
  });
  edges.sort();
  const tagSig = Object.keys(tagCount).sort().map(function (t) { return t + ':' + tagCount[t]; }).join(',');
  const canon = idList.slice().sort().join(',') + '|' + tagSig + '|' + edges.join(';');
  let h = 0x811c9dc5;
  for (let i = 0; i < canon.length; i++) {
    h ^= canon.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return 'r1:e' + edges.length + ':n' + idList.length + ':h' + ('00000000' + h.toString(16)).slice(-8);
}

/**
 * 重点队列可信度证据：按中央表统计每张卡的关联入度 rin 与前置入度 pin。
 * 弃用弱边「相关」、白名单外 tag、悬空引用（from/to 不在 ids）与自引用一律跳过；
 * pin 是 rin 的子集（前置边同时也计入 rin），由调用方按更高权重叠加。
 */
function relInDegreeEvidence(rel, ids) {
  const idList = Array.isArray(ids) ? ids : Object.keys(ids || {});
  const idSet = new Set(idList);
  const out = {};
  idList.forEach(function (id) { out[id] = { rin: 0, pin: 0 }; });
  const src = rel || {};
  Object.keys(src).forEach(function (from) {
    if (!idSet.has(from)) return;
    (Array.isArray(src[from]) ? src[from] : []).forEach(function (e) {
      if (!e || !e.to || e.to === from || !idSet.has(e.to)) return;
      const m = REL_TAG_META[e.tag];
      if (!m) return;
      out[e.to].rin++;
      if (m.prereq) out[e.to].pin++;
    });
  });
  return out;
}

/**
 * 卡片作为「基础性卡」的类型权重：概念 / 公式 / 定理最适合作基础（3），辨析次之（2），
 * 做题程序 / 应用题型返回 0 —— 它们不靠入度当基础。只用于候选评分的门控与加成，
 * 不改变 cardTypeOf 的既有分类语义。
 */
function foundationTypeWeight(card, metaPhrase) {
  const t = cardTypeOf(card, metaPhrase);
  if (t === 'concept' || t === 'formula' || t === 'theorem') return 3;
  if (t === 'distinction') return 2;
  return 0;
}

/**
 * 重点队列候选评分（离线生成与运行时重算共用的单一真源）：
 *   score = 关联入度×2 + 前置入度×4 + 类型置信加成 + 真题弱信号
 *   · 主信号是 REL 标签关系，前置入度权重更高；弃用「相关」与白名单外 tag 不计。
 *   · 卡片类型门控：概念/公式/定理/辨析可用入度当基础，做题程序/应用类不靠入度当基础；
 *     类型加成只在已有 REL 入度证据时给，避免无证据卡被凭空硬排。
 *   · examFreq 是仅 3 个有题库学科保留的真题频次，封顶为弱信号，不得盖过 REL 主信号。
 *   · 悬空引用跳过；无证据卡（score=0）不进候选，不凑数。
 * 返回按分数降序、同分按 id 升序的 [id, score] 数组。
 */
function queueCandidateScores(rel, cards, meta, examFreq) {
  const list = Array.isArray(cards) ? cards : [];
  const ids = list.map(function (c) { return c && c.id; }).filter(Boolean);
  const ev = relInDegreeEvidence(rel, ids);
  const exam = examFreq || {};
  const out = [];
  list.forEach(function (card) {
    if (!card || !card.id) return;
    const id = card.id;
    const e = ev[id] || { rin: 0, pin: 0 };
    const tw = foundationTypeWeight(card, meta && meta[id] ? meta[id][1] : '');
    const base = tw > 0 ? (e.rin * 2 + e.pin * 4) : 0;
    const bonus = base > 0 ? tw : 0;
    const tf = Number(exam[id]) || 0;
    const weak = tf > 0 ? Math.min(6, 1 + Math.floor(Math.log2(tf))) : 0;
    const score = base + bonus + weak;
    if (score > 0) out.push([id, score]);
  });
  out.sort(function (a, b) { return b[1] - a[1] || String(a[0]).localeCompare(String(b[0])); });
  return out;
}

// ===== BEGIN TESTABLE relations =====
// 单测（tests/relations.test.mjs）直接 import 这些纯函数；构建时本块被 STRIP 剥离，
// 浏览器里 REL_TAG_META 与各函数作为顶层声明进入 app.js 的同一 IIFE 作用域供消费端共享。
export {
  REL_TAG_META, REL_TAG_ALIAS, CARD_TYPES, cardTypeOf,
  isKnownTag, tagMeta, isSymmetricTag, isDiscrimTag, discrimTagMap, isPrereqTag,
  relSuggestTags, relSuggestRegex, relTagOptions, normalizeTag, activeRelations, relationNeighbors,
  mirrorEdges, validateRel, relStats, relInDegree,
  relSignature, relInDegreeEvidence, foundationTypeWeight, queueCandidateScores
};
// ===== END TESTABLE relations =====
