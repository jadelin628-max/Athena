/*
 * src/relations.mjs —— 知识关联标签的「中央元数据表」与纯函数
 *
 * 依据 docs/RELATIONS.md：数据形状（REL = { [id]: [{ to, tag, note?, src? }] }）由
 * DATA_SCHEMA.md 定义，本模块只承载 tag 词表、别名归一与合法性校验，供数据侧标注
 * 与四个消费端（interleave / queues / wrong / browse）共用，不再各自硬编码 tag 名单。
 *
 * 三条纪律：
 *   · 交错聚类只对「symmetric && discrim」的 tag 生效（同类/对比/类比），MAX_CLUSTER 由
 *     interleave.mjs 自己管；本表只回答「这个 tag 该不该进聚类」。
 *   · `前置` 方向固定「后继 → 前置」，语义由 browse.mjs 的 prereqOf/prereqOrder 消费；
 *     新增的前置边禁止成环，存量互指环由 browse.mjs 的 Tarjan 收成同层兼容（历史语义）。
 *   · `相关` 是语义最弱的历史弱边：只在白名单里保留存量，标 deprecated，既不被补镜像、
 *     也不在任何补全路径里产出新边，避免弱边稀释重点队列与知识网络的可信度。
 *
 * 本模块零依赖、纯函数，可被 node 直接 import 单测；浏览器里以顶层 const/function
 * 拼接进 app.js 的同一 IIFE 作用域，供各消费端直接引用（构建时 export 块被 STRIP 剥离）。
 */

// ---------------- 中央 tag 元数据表 ----------------
// 字段：
//   symmetric —— 是否对称关系（mirrorEdges 会为它补镜像边）
//   directed  —— 是否有明确方向（viz 画箭头；前置/理论/方法/应用/延伸/上位/下位）
//   discrim   —— 是否「易混待辨析」（与 symmetric 一起决定交错聚类）
//   prereq    —— 是否带调度含义的严格前置（browse.mjs 拓扑分层用）
//   suggest   —— 是否进入错题页「关联建议清单」（wrong.mjs，口径由本表生成）
//   vizColor  —— 知识网络可视化里该关系的边色
//   label     —— 展示名
//   desc      —— 语义与方向约定
//   deprecated—— 只保留存量、不再产出新边（当前仅 `相关`）
const REL_TAG_META = {
  '前置':     { symmetric: false, directed: true,  discrim: false, prereq: true,  suggest: true,  vizColor: '#d1495b', label: '严格前置',       desc: '方向固定「后继 → 前置」；判据是「没学 A，B 的定义或推导会断」，教学顺序不算；新增边禁止成环' },
  '组成':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: false, vizColor: '#6b8e6b', label: '整体→部分',       desc: '整体由这些部分构成；部分 → 整体（收编旧词「包含」）' },
  '同类':     { symmetric: true,  directed: false, discrim: true,  prereq: false, suggest: true,  vizColor: '#2f6fb0', label: '同类辨析',       desc: '辨析主 tag：同一考点下需辨别的两卡' },
  '对比':     { symmetric: true,  directed: false, discrim: true,  prereq: false, suggest: true,  vizColor: '#4b8fd0', label: '对比辨析',       desc: '成对易混、需对照记忆' },
  '类比':     { symmetric: true,  directed: false, discrim: true,  prereq: false, suggest: true,  vizColor: '#6aa9dc', label: '类比辨析',       desc: '结构相似、可类推（已并入同类，只保留存量）', deprecated: true },
  '等价变换': { symmetric: true,  directed: false, discrim: false, prereq: false, suggest: false, vizColor: '#2a9d8f', label: '等价变换',       desc: '可逆的等价改写（收编旧 tag「等价」）' },
  '逆运算':   { symmetric: true,  directed: false, discrim: false, prereq: false, suggest: false, vizColor: '#3aab9a', label: '互逆运算',       desc: '互为逆运算（求导↔积分等）' },
  '理论':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: false, vizColor: '#7b5ea7', label: '原理→结论',      desc: '原理/定理 → 由其推出的结论与应用（新增）' },
  '方法':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: false, vizColor: '#e08a1e', label: '通用解法→具体卡', desc: '通用解法/工具 → 使用它的具体卡（收编「工具」）' },
  '应用':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: true,  vizColor: '#d99a2b', label: '理论→应用',      desc: '理论/结论 → 具体应用场景' },
  '延伸':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: false, vizColor: '#8a94a6', label: '延伸拓展',        desc: '由本卡延伸出的后续/推广内容；也是「前置/方法/理论/应用」的反向读法' },
  '上位':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: false, vizColor: '#5d78a8', label: '上位概念',        desc: '本卡 → 更一般的上位概念（新增）' },
  '下位':     { symmetric: false, directed: true,  discrim: false, prereq: false, suggest: false, vizColor: '#5d78a8', label: '下位概念',        desc: '本卡 → 更具体的下位概念/特例（新增，收编「特例」）' },
  '相关':     { symmetric: false, directed: false, discrim: false, prereq: false, suggest: false, vizColor: '#b9bec7', label: '弱关联（存量）',   desc: '语义最弱的历史弱边；保留存量，不再产出新边', deprecated: true }
};

// ---------------- 存量 tag 别名归一 ----------------
// 全库历史上出现过 86 种 tag，其中多数是「具体定理/概念专名」或旧关系词，不该继续占 tag。
// 这里把语义可判定的旧 tag 归并到白名单 tag；原 tag 文本由数据侧逐字存进边的 note 字段
// （见 backup/scratch/relations/fill-rel.mjs），不丢信息。
// 未列出的（尤其一次性专名）由 normalizeTag 兜底：归到中性的 `同类` + note 存原名。
const REL_TAG_ALIAS = {
  // 旧关系类型词
  '工具': '方法', '方法母卡': '方法', '定理母卡': '理论', '类比': '同类', '类比': '同类',
  '包含': '组成', '构成': '组成',
  '等价': '等价变换',
  '来源': '理论', '结论': '理论',
  '推广': '延伸', '展开': '延伸', '后续': '延伸', '深化': '延伸',
  '特例': '下位', '上位': '上位', '下位': '下位',
  '同题': '同类', '基准': '同类', '注意': '同类',
  '端点判定': '方法',
  // 通用解法 / 定理名（能判定方向的归入方法或理论，原名仍存 note）
  '泰勒': '方法', '洛必达': '方法', '夹逼': '方法', '拉格朗日': '理论', '施密特': '方法',
  '罗尔': '理论', '柯西': '理论',
  '分部积分': '方法', '换元': '方法', '华里士': '方法', '比值': '方法', '莱布尼茨': '方法',
  '逐项求导': '方法', '裂项': '方法', '化简': '方法', '收敛半径': '方法',
  '特征方程': '方法', '可对角化': '方法', '实对称': '方法', '一阶线性': '方法',
  '二阶齐次': '方法', '非齐次': '方法', '可分离': '方法', '对应': '方法',
  'Delta 法': '方法', '蒙特卡洛': '方法', 'MLE': '方法', '期望最大化': '方法',
  '投影解释': '方法', '方差公式': '方法', '抽样分布': '理论',
  '大数定律': '理论', '强相合': '理论', '无偏性': '理论', '不变性': '理论',
  '两类错误': '理论', '似然比': '理论', '约束检验': '理论', '充分统计量': '理论',
  'UMVUE': '理论', '计数过程': '理论', '条件分布': '理论', '次序统计量': '理论',
  '多元回归': '理论', '复相关': '理论'
};

// ---------------- 纯函数：tag 白名单与语义查询 ----------------

/** tag 是否在白名单内（含 deprecated 的存量 `相关`）。 */
function isKnownTag(tag) {
  return Object.prototype.hasOwnProperty.call(REL_TAG_META, tag);
}

/** 取 tag 元数据；未知返回 null。 */
function tagMeta(tag) {
  return isKnownTag(tag) ? REL_TAG_META[tag] : null;
}

/** 是否对称（且非 deprecated）：mirrorEdges 只为它补镜像。 */
function isSymmetricTag(tag) {
  const m = REL_TAG_META[tag];
  return !!(m && m.symmetric && !m.deprecated);
}

/** 是否参与辨析聚类：必须 symmetric && discrim，规则与 interleave.mjs 既有口径一致。 */
function isDiscrimTag(tag) {
  const m = REL_TAG_META[tag];
  return !!(m && m.symmetric && m.discrim && !m.deprecated);
}

/** 交错聚类用的 tag 集合：恰好 { 同类:1, 对比:1, 类比:1 }。 */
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
  return !!(m && m.prereq && !m.deprecated);
}

/** 错题页「关联建议清单」所用 tag 集合（口径由本表 suggest 字段生成）。 */
function relSuggestTags() {
  return Object.keys(REL_TAG_META).filter(function (t) {
    const m = REL_TAG_META[t];
    return m.suggest && !m.deprecated;
  });
}

/** 由中央表生成的建议清单正则：与原硬编码 /同类|类比|对比|前置|应用/ 等价（子串匹配）。 */
function relSuggestRegex() {
  return new RegExp(relSuggestTags().join('|'));
}

/** 自建卡关联下拉可选 tag（排除 deprecated 的弱边，避免再产出 `相关`）。 */
function relTagOptions() {
  return Object.keys(REL_TAG_META).filter(function (t) { return !REL_TAG_META[t].deprecated; });
}

/**
 * tag 归一：白名单原样返回；别名表命中则换成目标 tag 且回带原值作 note；
 * 其余（一次性专名）兜底到中性 `同类` + note 存原名，保证「不丢信息」且不越白名单。
 * 返回 { tag, note }；note 为 null 表示无需补写。
 */
function normalizeTag(tag) {
  if (isKnownTag(tag)) return { tag: tag, note: null };
  if (Object.prototype.hasOwnProperty.call(REL_TAG_ALIAS, tag)) {
    return { tag: REL_TAG_ALIAS[tag], note: tag };
  }
  return { tag: '同类', note: String(tag == null ? '' : tag) };
}

// ---------------- 纯函数：mirrorEdges ----------------

/**
 * 给所有对称 tag 的边补镜像（A→B 存在、B→A 缺失时补 B→A），不改入参、不落盘。
 * 幂等：已存在反向边则跳过；自引用、悬空目标、deprecated 弱边一律不补。
 * 补出的镜像边带 src:'mirror'，标明它是零编造的对称补全，便于审计与回滚。
 * 可选 ids（DATA 的 id 集合）：传入后只给两端都在 ids 内的边补镜像，
 * 避免把悬空引用「镜像」出新的悬空 key；不传时按纯对称化处理（单测用）。
 */
function mirrorEdges(rel, ids) {
  const valid = ids ? new Set(ids) : null;
  const src = rel || {};
  const out = {};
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
      out[to].push({ to: from, tag: tag, src: 'mirror' });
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
    arr.forEach(function (e, i) {
      if (!e || typeof e !== 'object') { errors.push({ type: 'bad-edge', from: from, index: i }); return; }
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
 * 重点队列可信度：以中央表为准统计关联入度，deprecated 弱边（相关）不计入，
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
      if (!m || m.deprecated) return;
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
      if (!m || m.deprecated) return;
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
  relSuggestTags, relSuggestRegex, relTagOptions, normalizeTag,
  mirrorEdges, validateRel, relStats, relInDegree,
  relSignature, relInDegreeEvidence, foundationTypeWeight, queueCandidateScores
};
// ===== END TESTABLE relations =====
