/*
 * src/importance.mjs —— 卡片重要度（算法产物）
 *
 * 数据来自 data/importance.js（tools/build-importance.mjs 生成）。
 * **权重按科目类型分**（T237）：学业·有题库沿用五维；无题库的科目没有「考频」这一维，
 * 把权重让给章节与网络中心性，具体见 W_BY_GROUP：
 *   学业·有题库：真题 30% + PageRank 30% + 关联数 15% + 类型 15% + 章节 10%
 *   学业·无题库：PageRank 38% + 关联 15% + 类型 15% + 章节 32%
 *   技能（编程）：PageRank 36% + 关联 14% + 类型 20% + 章节 30%（程序卡不打折）
 *   语言：PageRank 30% + 关联 15% + 类型 15% + 章节 40%
 *   兴趣：PageRank 45% + 关联 20% + 类型 15% + 章节 20%
 * ★ 是「本科目内相对分位」：前 10% 5★、10–30% 4★、30–60% 3★、60–85% 2★、其余 1★
 *
 * 这里只做读取与解释，不重算（题库懒加载，浏览器里拿不到全量频次）。
 * 改算法后跑 `node tools/build-importance.mjs` 重新生成。
 */
var IMPORTANCE_DATA = (typeof window !== 'undefined' && window.IMPORTANCE) || null;

var IMPORTANCE_TYPE_LABEL = {
  concept: '概念', formula: '公式', theorem: '定理', distinction: '辨析', procedure: '做题程序'
};

function importanceSubject(sid) {
  return (IMPORTANCE_DATA && IMPORTANCE_DATA.subjects && IMPORTANCE_DATA.subjects[sid]) || null;
}

function importanceOf(id, sid) {
  var s = importanceSubject(sid);
  return (s && s.cards && s.cards[id]) || null;
}

function importanceStarOf(id, sid) {
  var e = importanceOf(id, sid);
  return e ? e.k : 0;
}

/** 该科实际用的权重：生成器把每科的权重写在 subjects[sid].w 里（按 group 选）。
 *  不传 sid 时退回学业·有题库的五维口径。 */
function importanceWeightsOf(sid) {
  var s = sid ? importanceSubject(sid) : null;
  if (s && s.w) return s.w;
  return (IMPORTANCE_DATA && IMPORTANCE_DATA.weights) || { exam: 0.3, net: 0.3, degree: 0.15, type: 0.15, chap: 0.1 };
}

/** 明细：每项「原始值 → 归一化 → 权重 → 得分」，各项得分之和等于总分。 */
function importanceDetail(id, sid) {
  var e = importanceOf(id, sid);
  var s = importanceSubject(sid);
  if (!e || !s) return null;
  var w = importanceWeightsOf(sid);
  var scale = 100 / (s.m || 1);
  var hasExam = w.exam > 0;
  var items = [
    { key: 'exam', label: '真题频次', raw: hasExam ? (e.f + ' 次') : '本科目无题库，不计入', x: e.x.exam, w: w.exam, points: e.x.exam * w.exam * scale },
    { key: 'net', label: '网络中心性', raw: 'PageRank ' + e.x.net.toFixed(2), x: e.x.net, w: w.net, points: e.x.net * w.net * scale },
    { key: 'degree', label: '相关卡数量', raw: e.d + ' 张', x: e.x.degree, w: w.degree, points: e.x.degree * w.degree * scale },
    { key: 'type', label: '卡片类型', raw: IMPORTANCE_TYPE_LABEL[e.t] || '未分类', x: e.x.type, w: w.type, points: e.x.type * w.type * scale },
    { key: 'chap', label: '章节权重', raw: hasExam ? ('本章真题占比 ' + Math.round(e.x.chap * 100) + '%') : s.g === 'lang' ? '各章等权' : ('本章卡片占比 ' + Math.round(e.x.chap * 100) + '%'), x: e.x.chap, w: w.chap, points: e.x.chap * w.chap * scale }
  ];
  items.forEach(function (it) { it.points = Math.round(it.points * 10) / 10; });
  return {
    star: e.k, score: e.s, rank: e.r, total: s.n, pct: e.p, items: items,
    formula: '总分 = Σ(归一化值 × 权重)，再按全科最高分折算到 100 分制；★ 取本科目内分位。权重按科目类型取值。'
  };
}
