// ===== 题库（Bank）模块 =====
// POC：以「真题」为唯一题源，题型（自带五星出现频率，由库内实际频次统计）与
// 知识点标签（复用现有 data/<subj>.js 的 id，自带五星难度）并列两套体系 + 难度五星筛选。
// 按内容清单加载当前科目的 data/bank_<subj>.js（window.BANK.<subj>）。
// 本文件由 tools/build.mjs 拼进 app.js（与其它 src/*.mjs 同处一个 IIFE），函数互相直接调用。
//
// 学科范围（t17）：题库不再自带页内学科选择，范围恒等于全局学科选择器当前学科
// （src/app.mjs 的 currentSubjectId，题库与学科 id 同名）；无题库时渲染空状态。
// 四组筛选（题型 / 知识点 / 难度≥ / 年份·卷，t14 追加年份）收进自建下拉（trigger button +
// 弹层 listbox）：原生 <select> 的 <option> 只吃纯文本、承载不了 KaTeX 公式与随选择变化的
// data-arg，故选项自带 data-action="bankFilter" + data-arg（type= / tag= / star= / year=），
// 由 src/actions.mjs 的全局 click 委托派发既有动作与既有参数名，不新增 action 名；
// 状态改写与重渲染仍统一收口在 src/actions.mjs 的 case 'bankFilter'。

// ---- 会话级状态 ----
// ⚠️ 这些状态变量声明在 src/learn.mjs 的「视图状态」区（与 browse*/wrong* 同处），
// 因为所有 src/*.mjs 会被 tools/build.mjs 拼进同一个 IIFE 作用域——同一作用域里
// 重复声明（var 或 let）会直接抛语法错误。此处只使用，不再声明；新增状态必须
// 同步补进 learn.mjs 的 resetSessionState()。

var BANK_SUBJECT_META = {
  math3: { label: '数学三', short: '数三', subject: 'math3' },
  inv: { label: '投资学', short: '投资', subject: 'inv' },
  mon: { label: '货币金融学', short: '货银', subject: 'mon' },
  metrics: { label: '计量经济学', short: '计量', subject: 'metrics' },
  macro: { label: '宏观经济学', short: '宏观', subject: 'macro' },
  econ: { label: '微观经济学', short: '微观', subject: 'econ' },
  dsa: { label: '数据结构与算法', short: '算法', subject: 'dsa' },
  games: { label: '博弈论', short: '博弈论', subject: 'games' },
  corp: { label: '公司金融', short: '公司金融', subject: 'corp' },
  acct: { label: '会计学基础', short: '会计', subject: 'acct' },
  fsa: { label: '财务报表分析', short: '财报分析', subject: 'fsa' },
  cognition: { label: '认知心理学', short: '认知', subject: 'cognition' },
  stats: { label: '统计学', short: '统计', subject: 'stats' }
};

var BANK_SUBJECT_ORDER = ['math3', 'econ', 'stats', 'acct', 'fsa', 'cognition', 'games', 'corp', 'dsa', 'macro', 'inv', 'mon', 'metrics'];

// ---- 纯函数（可测）----
// ===== BEGIN TESTABLE bank-helpers =====
// 星级统计、题型频率、知识点标签解析、筛选谓词、扁平化题目列表。
// 全部不读写 DOM，单测可直接 import（见 tests/bank.test.mjs）。

// 题库数据范围＝全局学科选择器的当前学科（src/app.mjs 的 currentSubjectId）。
// 题库范围与内容清单同步
// → 返回 null，由渲染层给空状态提示（不得抛错）。
function bankCurrentSubjectId() {
  var sid = (typeof currentSubjectId === 'undefined') ? null : currentSubjectId;
  if (!sid) return null;
  sid = String(sid);
  return BANK_SUBJECT_ORDER.indexOf(sid) >= 0 ? sid : null;
}

function bankStarLevel(value) {
  var n = Math.round(Number(value) || 0);
  if (n < 1) n = 1;
  if (n > 5) n = 5;
  return n;
}

function bankStars(value) {
  return '★'.repeat(bankStarLevel(value)) + '☆'.repeat(5 - bankStarLevel(value));
}

// 题型出现频率 → 五星：按本科目题库占比划入 3–5★。
// 频率全部来自库内真题实际统计，不由人工硬编码。
function bankTypeStars(freq, total) {
  var f = Number(freq) || 0;
  var t = Number(total) || 0;
  if (t <= 0 || f <= 0) return 3;
  var p = f / t;
  if (p >= 0.18) return 5;
  if (p >= 0.13) return 4;
  return 3;
}

// 题型频率表：[{ key, name, def, judge, sample, count, ratio, stars }]，按频次降序
function bankTypeFrequency(subjectId) {
  var bank = bankData(subjectId);
  if (!bank) return [];
  var total = bank.questions.length || 1;
  var freq = {};
  for (var i = 0; i < bank.questions.length; i++) {
    var t = bank.questions[i].type;
    freq[t] = (freq[t] || 0) + 1;
  }
  var rows = [];
  for (var j = 0; j < bank.types.length; j++) {
    var ty = bank.types[j];
    var count = freq[ty.key] || 0;
    rows.push({
      key: ty.key,
      name: ty.name || ty.key,
      def: ty.def || '',
      judge: ty.judge || '',
      sample: ty.sample || '',
      count: count,
      ratio: count / total,
      stars: bankTypeStars(count, total)
    });
  }
  rows.sort(function (a, b) { return b.count - a.count || (a.key < b.key ? -1 : 1); });
  return rows;
}

// 知识点标签拆科：`<subjectId>:<cardId>` 为跨科标签（如数三概率真题挂 `stats:pb06`），
// 无前缀即本科目。数学三只承担高数与线代，概率统计卡统一在统计科，所以跨科写法是常规形态。
function bankTagParts(subjectId, tagId) {
  var s = String(tagId == null ? '' : tagId);
  var i = s.indexOf(':');
  if (i > 0) return { subject: s.slice(0, i), id: s.slice(i + 1) };
  return { subject: subjectId, id: s };
}

// 知识点标签 → 所属 cat 名（复用 data/<subj>.js 的 CATS）
function bankTagCat(subjectId, tagId) {
  var parts = bankTagParts(subjectId, tagId);
  var subj = bankSubjectData(parts.subject);
  if (!subj) return '';
  var list = subj.DATA || subj.data || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === parts.id) return (subj.CATS && subj.CATS[list[i].cat]) || list[i].cat || '';
  }
  return '';
}

// 知识点标签 → 卡片标题（题库详情里给标签加 tooltip）
function bankTagTitle(subjectId, tagId) {
  var parts = bankTagParts(subjectId, tagId);
  var subj = bankSubjectData(parts.subject);
  if (!subj) return '';
  var list = subj.DATA || subj.data || [];
  for (var i = 0; i < list.length; i++) if (list[i].id === parts.id) return list[i].title || '';
  return '';
}

// 题型筛选值的匹配规则：同科目内是题型 key（'regress'）。t15 的「全部科目」视图曾用合并
// key（'stats:regress'）避免 math3 与 stats 的同名题型（都有 'estimate'）串味；t17 起范围恒为
// 单一科目，已不再产生合并 key，这里保留解析以兼容历史会话值。
function bankTypeSelected(q, sel) {
  if (!sel || sel === 'all') return true;
  var s = String(sel);
  var colon = s.indexOf(':');
  if (colon > 0) {
    var sid = s.slice(0, colon);
    var key = s.slice(colon + 1);
    if (BANK_SUBJECT_ORDER.indexOf(sid) >= 0) return q.subject === sid && q.type === key;
  }
  return q.type === s;
}

// 历史遗留的合并题型 key（'sid:key'）在本科目的下拉里没有对应选项，会变成「看不见的筛选
// 条件」（列表被筛掉一截而下拉显示全部）→ 渲染前回到全选态自愈。
function bankNormalizeTypeFilter(subjectId) {
  if (!bankType || bankType === 'all') return;
  var rows = bankTypeFrequency(subjectId);
  for (var i = 0; i < rows.length; i++) if (rows[i].key === bankType) return;
  bankType = 'all';
}

// 单题是否满足当前筛选（纯函数，测试直接调用）。
// 学科不在谓词里：范围由 bankFilteredQuestions() 按全局学科收敛（f.subject 仅作可选后置条件）。
// 频率按题型在当前科题库中的出现频率星级精确筛选。
function bankMatch(q, f) {
  if (f.subject && f.subject !== 'all' && q.subject !== f.subject) return false;
  if (!bankYearSelected(q, f.year)) return false; // t14：f.year 缺省（历史调用方）时不参与匹配
  if (!bankTypeSelected(q, f.type)) return false;
  if (f.tag && f.tag !== 'all' && (q.tags || []).indexOf(f.tag) < 0) return false;
  if (f.star && f.star !== 'all' && bankStarLevel(q.star) < Number(f.star)) return false;
  if (f.frequency && f.frequency !== 'all' && Number(q.typeStars) !== Number(f.frequency)) return false;
  if (f.query) {
    var needle = String(f.query).trim().toLowerCase();
    if (needle) {
      var hay = (String(q.stem || '') + ' ' + String(q.answer || '') + ' ' + String(q.hint || '') + ' ' + String(q.traps || '')).toLowerCase();
      if (hay.indexOf(needle) < 0) return false;
    }
  }
  return true;
}

// 三科题目扁平化（每题挂 subject 与由库内频次统计出的 typeStars）
function bankAllQuestions() {
  var out = [];
  for (var i = 0; i < BANK_SUBJECT_ORDER.length; i++) {
    var sid = BANK_SUBJECT_ORDER[i];
    var bank = bankData(sid);
    if (!bank) continue;
    var rows = bankTypeFrequency(sid);
    var frequencyByType = {};
    for (var j = 0; j < rows.length; j++) frequencyByType[rows[j].key] = rows[j];
    for (var k = 0; k < bank.questions.length; k++) {
      var q = bank.questions[k];
      var copy = {};
      for (var key in q) if (Object.prototype.hasOwnProperty.call(q, key)) copy[key] = q[key];
      copy.subject = sid;
      copy.subjectLabel = (BANK_SUBJECT_META[sid] && BANK_SUBJECT_META[sid].label) || sid;
      copy.typeName = bankTypeName(sid, q.type);
      var frequency = frequencyByType[q.type] || { stars: 3, count: 0, ratio: 0 };
      copy.typeStars = frequency.stars;
      copy.typeCount = frequency.count;
      copy.typeRatio = frequency.ratio;
      out.push(copy);
    }
  }
  return out;
}

// 当前学科（全局学科选择器）下、满足当前会话筛选的题目。
// 范围收敛在这里完成：先按学科过滤，再套题型/知识点/难度/关键词谓词。
function bankFilteredQuestions() {
  var sid = bankCurrentSubjectId();
  if (!sid) return [];
  var all = bankAllQuestions();
  var f = bankCurrentFilter();
  var out = [];
  for (var i = 0; i < all.length; i++) {
    if (all[i].subject !== sid) continue;
    if (bankMatch(all[i], f)) out.push(all[i]);
  }
  out.sort(bankSortCompare);
  return out;
}

// 列表排序：题号 / 年份 / 难度 / 题型频率星级，各支持正序、倒序。
// 次级键固定为「年份降序 → 题号数值升序 → id」，保证同键内顺序稳定、不会每次重排都跳动。
// 题号按**数值**排序：「二(9)」必须排在「二(10)」之前，字符串比较会把 10 排到 9 前。
function bankSortCompare(a, b) {
  var dir = bankSortDir === 'asc' ? 1 : -1;
  var primary = 0;
  if (bankSort === 'no') {
    primary = bankNoOrder(a) - bankNoOrder(b);
    if (primary === 0) {
      var ta = bankNoText(a), tb = bankNoText(b);
      primary = ta === tb ? 0 : (ta < tb ? -1 : 1);
    }
  } else if (bankSort === 'star') {
    primary = bankStarLevel(a.star) - bankStarLevel(b.star);
  } else if (bankSort === 'frequency') {
    primary = (Number(a.typeStars) || 0) - (Number(b.typeStars) || 0);
  } else {
    primary = (Number(a.year) || 0) - (Number(b.year) || 0);
  }
  if (primary !== 0) return primary * dir;
  if (a.year !== b.year) return (Number(b.year) || 0) - (Number(a.year) || 0);
  var na = bankNoOrder(a) - bankNoOrder(b);
  if (na !== 0) return na;
  return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
}

// 排序控件：四个键 + 方向。放在工具条右侧，与「重置筛选」并列。
function bankSortBar() {
  var bar = el('div', 'bank-sort');
  bar.setAttribute('data-bank-sort', bankSort + ':' + bankSortDir);
  bar.appendChild(el('span', 'bank-sort-label', '排序'));
  [['year', '年份'], ['no', '题号'], ['star', '难度'], ['frequency', '频率']].forEach(function (it) {
    var b = el('button', 'bank-sort-key' + (bankSort === it[0] ? ' is-on' : ''), it[1]);
    b.setAttribute('type', 'button');
    b.setAttribute('data-action', 'bankSort');
    b.setAttribute('data-arg', it[0]);
    b.setAttribute('aria-pressed', bankSort === it[0] ? 'true' : 'false');
    bar.appendChild(b);
  });
  var d = el('button', 'bank-sort-dir', bankSortDir === 'asc' ? '↑ 正序' : '↓ 倒序');
  d.setAttribute('type', 'button');
  d.setAttribute('data-action', 'bankSort');
  d.setAttribute('data-arg', 'dir');
  d.setAttribute('title', '切换正序 / 倒序');
  bar.appendChild(d);
  return bar;
}

// 当前会话筛选条件对象（与 src/learn.mjs 里声明的会话状态一一对应）
// 学科由全局学科选择器决定；频率题数与题型频率统计同源。
function bankCurrentFilter() {
  return {
    type: bankType,
    tag: bankTag,
    star: bankStar,
    frequency: bankFrequency,
    year: bankYear,
    query: bankQuery
  };
}

// 概览口径：各科**总量**（题数 / 题型数）——读全库，不接收筛选结果，因此恒不随筛选变化。
// 曾经的缺陷：概览卡复用筛选命中的 rows，选「数学三」后另两科显示 0 题，像数据丢失。
function bankSubjectTotals() {
  var all = bankAllQuestions();
  var out = { total: all.length, subjects: {} };
  for (var i = 0; i < all.length; i++) {
    var s = all[i].subject;
    if (!out.subjects[s]) out.subjects[s] = { count: 0, types: {} };
    out.subjects[s].count++;
    out.subjects[s].types[all[i].type] = true;
  }
  return out;
}

function bankSubjectTotal(totals, subjectId) {
  var st = (totals && totals.subjects && totals.subjects[subjectId]) || null;
  return st ? st.count : 0;
}

function bankSubjectTypeCount(totals, subjectId) {
  var st = (totals && totals.subjects && totals.subjects[subjectId]) || null;
  return st ? Object.keys(st.types).length : 0;
}

// 概览区第二行文案：当前筛选命中 N 题（未筛选时 N = 总量，省掉「全部」后缀）
function bankHitText(hits, total) {
  var n = Number(hits) || 0;
  var t = Number(total) || 0;
  return '当前筛选命中 ' + n + ' 题' + (n === t ? '' : '（全部 ' + t + ' 题）');
}

// 工具条范围文案：科目范围 + 该范围总量（总量口径，不随筛选变化；活数在概览命中行）
function bankScopeText(subjectId, totals) {
  if (!subjectId || subjectId === 'all') return '全部三科 · 共 ' + (Number((totals && totals.total) || 0)) + ' 题';
  var meta = BANK_SUBJECT_META[subjectId] || {};
  return (meta.label || subjectId) + ' · 共 ' + bankSubjectTotal(totals, subjectId) + ' 题 · ' +
    bankSubjectTypeCount(totals, subjectId) + ' 类题型';
}

// ---- 下拉筛选选项（纯函数，返回 [{ value, label }]）----
// 原生 <select> 的选项构造与 DOM 无关，单测可直接断言内容/顺序/上限；
// 题型星级与题数一律来自库内实际频次统计（bankTypeFrequency），不由人工硬编码。

var BANK_TAG_OPTION_LIMIT = 60;

// 题型：首项全选 + 按库内频次降序，展示频率星级。
function bankTypeOptions(subjectId) {
  var out = [{ value: 'all', label: '全部题型' }];
  var sid = subjectId || bankCurrentSubjectId();
  if (!sid) return out;
  var rows = bankTypeFrequency(sid);
  for (var i = 0; i < rows.length; i++) {
    out.push({
      value: rows[i].key,
      label: rows[i].name + ' ' + bankStars(rows[i].stars)
    });
  }
  return out;
}

// 知识点排名：按当前命中数降序（title/cat 复用现有知识点数据）
function bankTagRanking(rows) {
  var bag = {}, counts = {};
  for (var i = 0; i < (rows || []).length; i++) {
    var tags = rows[i].tags || [];
    for (var j = 0; j < tags.length; j++) {
      var id = tags[j];
      counts[id] = (counts[id] || 0) + 1;
      if (!bag[id]) bag[id] = { id: id, subject: rows[i].subject, star: 0 };
      if (rows[i].star > bag[id].star) bag[id].star = rows[i].star;
    }
  }
  var list = [];
  for (var key in bag) if (Object.prototype.hasOwnProperty.call(bag, key)) {
    list.push({
      id: bag[key].id,
      subject: bag[key].subject,
      star: bag[key].star,
      count: counts[key],
      title: bankTagTitle(bag[key].subject, bag[key].id) || bag[key].id,
      cat: bankTagCat(bag[key].subject, bag[key].id)
    });
  }
  list.sort(function (a, b) { return b.count - a.count || (a.id < b.id ? -1 : 1); });
  return list;
}

function bankTagOptionLabel(t) {
  return t.title + (t.cat ? ' · ' + t.cat : '') + ' · ' + t.count + ' 题';
}

// 知识点选项：首项全选 + 按命中数降序、上限 BANK_TAG_OPTION_LIMIT。
// 当前选中的知识点即使被上限截断也必须出现在选项里（否则下拉回填会跳到首项，
// 用户看不到自己选了哪一个）；超限数量由 bankTagOptionHidden 给出提示。
function bankTagOptions(rows, selectedId, limit) {
  var out = [{ value: 'all', label: '全部知识点' }];
  var lim = Number(limit) > 0 ? Math.floor(Number(limit)) : BANK_TAG_OPTION_LIMIT;
  var ranked = bankTagRanking(rows);
  var picked = ranked.slice(0, lim);
  var sel = (selectedId && selectedId !== 'all') ? String(selectedId) : '';
  if (sel) {
    var has = false;
    for (var i = 0; i < picked.length; i++) if (picked[i].id === sel) has = true;
    if (!has) {
      for (var j = 0; j < ranked.length; j++) {
        if (ranked[j].id === sel) { picked.unshift(ranked[j]); break; }
      }
    }
  }
  for (var k = 0; k < picked.length && out.length - 1 < lim; k++) {
    out.push({ value: picked[k].id, label: bankTagOptionLabel(picked[k]) });
  }
  return out;
}

// 被上限收进「其余 N 个知识点（缩小筛选后可见）」提示的数量
function bankTagOptionHidden(rows, selectedId, limit) {
  var lim = Number(limit) > 0 ? Math.floor(Number(limit)) : BANK_TAG_OPTION_LIMIT;
  var shown = bankTagOptions(rows, selectedId, lim).length - 1; // 减去「全部知识点」
  return Math.max(0, bankTagRanking(rows).length - shown);
}

// 难度（≥）：全部难度 + ★5…★1
function bankStarOptions() {
  var out = [{ value: 'all', label: '全部难度' }];
  for (var s = 5; s >= 1; s--) out.push({ value: String(s), label: bankStars(s) });
  return out;
}

// 只列当前学科存在的星级，每一项对应一个完整等级。
function bankFrequencyOptions(subjectId) {
  var out = [{ value: 'all', label: '全部频率' }];
  var seen = {};
  bankTypeFrequency(subjectId).forEach(function (row) {
    var stars = Number(row.stars) || 0;
    if (!stars || seen[stars]) return;
    seen[stars] = true;
    out.push({ value: String(stars), label: bankStars(stars) });
  });
  return out;
}

// 下拉回填：当前值在选项里就选中它，否则回到首项（全选）
function bankSelectValue(options, current) {
  var v = String(current == null || current === '' ? 'all' : current);
  for (var i = 0; i < options.length; i++) if (String(options[i].value) === v) return v;
  return 'all';
}

// 来源徽标里的「院校」段：q.school 由数据侧补齐（t19），缺省回退科目名，
// 保证 POC 数据尚未带 school 时徽标语义仍完整（不得为此改 data/bank_*.js）。
function bankSchoolLabel(q) {
  if (!q) return '';
  var school = q.school ? String(q.school).trim() : '';
  if (school) return school;
  return q.subjectLabel ||
    (BANK_SUBJECT_META[q.subject] && BANK_SUBJECT_META[q.subject].label) ||
    q.subject || '';
}

// ---- t14 年份/卷 筛选（纯函数，选项派生与谓词都在 TESTABLE 块内）----
// 值编码：同一年只有一份来源（q.school）时用裸年份 '2013'——选项文案最短；
// 同一年有多份来源时用 '年份|来源'（来源 = bankSchoolLabel(q)。只按年份合并会把两份卷的题目
// 混在一个选项里、也说不清考生看到的是哪一份）。注：2025 数学三曾同时存在「入学统一考试」与
// 「招生考试」两种写法，t21 已按试题册封面统一为「招生考试」；t32 起统计学科入库卡片派生题，
// 同一年不同学校/卷子真实并存（2016 年就有 10 种来源），「同年多来源 → 年份|来源」因此是常态分支。
// 同一份卷子内出现两种写法（含措辞漂移）会被 tools/check_data.mjs 的「题源一致性」校验判红。
// 年份与来源一律从题目自带的 q.year / q.school 派生 → data/bank_*.js 零改动。

function bankYearSelected(q, sel) {
  var v = sel == null ? '' : String(sel);
  if (!v || v === 'all') return true;
  var bar = v.indexOf('|');
  if (bar < 0) return String(q.year) === v;
  return String(q.year) === v.slice(0, bar) && bankSchoolLabel(q) === v.slice(bar + 1);
}

// 来源简称：去掉来源串尾部的「<年份> 年」（数据侧 school 形如「…考试-数学三 2025 年」），
// 仅用于同年多来源时的选项文案；value 里始终存完整来源串，避免出现两个同名前缀互相覆盖。
function bankYearSourceLabel(year, school) {
  var s = String(school == null ? '' : school).trim();
  var y = String(year == null ? '' : year);
  if (y) s = s.replace(new RegExp('\\s*' + y + '\\s*年?\\s*$'), '').trim();
  return s || String(school == null ? '' : school).trim();
}

// 年份/卷 排名：按 (年份, 来源) 聚合当前科目的题目，年份降序、同年按来源升序，附题数。
function bankYearRows(subjectId) {
  var sid = subjectId || bankCurrentSubjectId();
  var bank = sid ? bankData(sid) : null;
  var list = (bank && bank.questions) || [];
  var bag = {}, out = [];
  for (var i = 0; i < list.length; i++) {
    var q = list[i];
    // 年份维度只认真题：
    // 若混进来，同年会显示「23 道真题 + N 条例题」，看起来像重复、也让逐年题数偏离考纲标准
    // （数学三 2010–2020 每年 23 题、2021 起每年 22 题）。卡片例题仍在「全部年份」与题型/知识点维度可见。
    var year = q.year == null ? '' : String(q.year);
    if (!year) continue;
    var school = bankSchoolLabel(q);
    var key = year + '|' + school;
    if (!bag[key]) { bag[key] = { year: year, school: school, count: 0 }; out.push(bag[key]); }
    bag[key].count++;
  }
  out.sort(function (a, b) {
    var ya = Number(a.year), yb = Number(b.year);
    var d = (isNaN(ya) || isNaN(yb)) ? String(b.year).localeCompare(String(a.year)) : yb - ya;
    if (d) return d;
    if (a.school === b.school) return 0;
    return a.school < b.school ? -1 : 1;
  });
  return out;
}

// 年份选项：首项全选 + 逐年（同年多来源时逐年逐来源），label 形如
// 「2013 年 · 8 题」（同年单来源 → value 为裸年份）/
// 「2016 年 · 复旦大学 432 统计学真题 · 5 题」（同年多来源 → value 为「年份|来源」）。
// 注：t32 起统计学科入库了卡片派生题，同一年的不同学校/卷子真实并存（如 2016 年有 10 种来源），
// 多来源 「年份|来源」 编码因此成为常态；同一份卷子内不得出现两种 school 写法，由
// tools/check_data.mjs 的「题源一致性」校验与 tests/bank.test.mjs 的年份/来源口径用例守住。
function bankYearOptions(subjectId) {
  var rows = bankYearRows(subjectId);
  var perYear = {};
  for (var i = 0; i < rows.length; i++) perYear[rows[i].year] = (perYear[rows[i].year] || 0) + 1;
  var out = [{ value: 'all', label: '全部年份' }];
  for (var j = 0; j < rows.length; j++) {
    var r = rows[j];
    var multi = perYear[r.year] > 1;
    out.push({
      value: multi ? r.year + '|' + r.school : r.year,
      label: multi
        ? r.year + ' 年 · ' + bankYearSourceLabel(r.year, r.school) + ' · ' + r.count + ' 题'
        : r.year + ' 年 · ' + r.count + ' 题'
    });
  }
  return out;
}

// 会话里的年份值在当前科目的选项里没有对应项（历史会话值 / 切换学科后跨科残留）→ 回全选态自愈，
// 否则下拉显示「全部年份」而列表被一个看不见的年份条件筛住（同 bankNormalizeTypeFilter 的范式）。
function bankNormalizeYearFilter(subjectId) {
  var cur = bankYear == null ? '' : String(bankYear);
  if (!cur || cur === 'all') { bankYear = ''; return; }
  var opts = bankYearOptions(subjectId);
  for (var i = 0; i < opts.length; i++) if (String(opts[i].value) === cur) return;
  bankYear = '';
}

// ---- 运行时小工具 ----

function bankData(subjectId) {
  var bank = (typeof window !== 'undefined' && window.BANK) || {};
  return bank[subjectId] || null;
}

function bankSubjectData(subjectId) {
  if (typeof window === 'undefined' || !window.SUBJECTS) return null;
  var meta = BANK_SUBJECT_META[subjectId];
  var sid = (meta && meta.subject) || subjectId;
  return window.SUBJECTS[sid] || null;
}
// 错题本查重口径 —— 必须与 src/wrong.mjs 的 markAsWrong 入库查重完全一致：
//   wrong.mjs:363-373  `(DB.wrongs[wid].q || '').trim() === (ex.q || '').trim()`
// 即「题干原文去首尾空白后严格相等」：不折叠内部空白、不做全角/半角归一化、不比对解析。
// bankAddToWrong 传的 ex.q 就是 q.stem（bank.mjs 的 ex.q = q.stem），两边输入同源。
function bankSameQuestion(a, b) {
  return String(a === null || a === undefined ? '' : a).trim() ===
         String(b === null || b === undefined ? '' : b).trim();
}

// 题库笔记：按题目 id 存在 DB.bankNotes（导入/导出/同步与错题笔记同一套净化）
function bankNoteGet(id) {
  return (typeof DB !== 'undefined' && DB && DB.bankNotes && typeof DB.bankNotes[id] === 'string') ? DB.bankNotes[id] : '';
}
function bankNoteSet(id, value) {
  if (typeof DB === 'undefined' || !DB) return;
  if (!DB.bankNotes || typeof DB.bankNotes !== 'object') DB.bankNotes = {};
  DB.bankNotes[id] = String(value == null ? '' : value);
  if (typeof saveDB === 'function') saveDB();
}

// 在错题本里按题干查找已有条目（与 wrong.mjs:363-364 同一数据源 DB.wrongs 与同一比较）。
// 读取走 wrong.mjs 已公开的 wrongCard(wid)；它不可用时退回同源直读，保证浏览器侧恒可用。
function bankLookupWrongEntry(q) {
  if (typeof DB === 'undefined' || !DB || !DB.wrongs) return null;
  var ids = Object.keys(DB.wrongs);
  var readWrong = (typeof wrongCard === 'function') ? wrongCard : function (wid) { return DB.wrongs[wid]; };
  var stem = (q && q.stem) || '';
  for (var i = 0; i < ids.length; i++) {
    var w = readWrong(ids[i]);
    if (w && bankSameQuestion(w.q, stem)) return { id: ids[i], entry: w };
  }
  return null;
}

// 某题是否已在错题本中（判定口径见上，与入库查重同源）
function bankWrongState(q) {
  var hit = bankLookupWrongEntry(q);
  return { inBook: !!(hit && hit.entry), entry: (hit && hit.entry) || null };
}

// 选择题答案字母（纯函数）——数据侧 options 是纯文本数组、没有「正确项」字段，字母只能从
// answer 散文派生（如「选 B。记 $a_n=…」）。三个正则按序取第一个命中，口径与
// tests/bank.test.mjs 的期望答案护栏（人工转录 tests/fixtures/bank-answer-manifest.json）逐字一致：
//   ① 选 X  ② 答案：X / 答案 X  ③ 括号式 (X)
// 解析不出返回 null（界面据此不显示空标识；data/bank_*.js 零改动）。
var BANK_CHOICE_RES = [/选\s*([A-D])\b/, /答案\s*[：:]?\s*\(?([A-D])\)?/, /\(([A-D])\)/];
function bankChoiceLetter(q) {
  var text = (q && q.answer != null) ? String(q.answer) : '';
  if (!text) return null;
  for (var i = 0; i < BANK_CHOICE_RES.length; i++) {
    var m = BANK_CHOICE_RES[i].exec(text);
    if (m) return m[1];
  }
  return null;
}
// ===== END TESTABLE bank-helpers =====

function bankAvailableSubjects() {
  var out = [];
  for (var i = 0; i < BANK_SUBJECT_ORDER.length; i++) {
    if (bankData(BANK_SUBJECT_ORDER[i])) out.push(BANK_SUBJECT_ORDER[i]);
  }
  return out;
}

function bankTypeName(subjectId, typeKey) {
  var bank = bankData(subjectId);
  if (!bank) return typeKey;
  for (var i = 0; i < bank.types.length; i++) if (bank.types[i].key === typeKey) return bank.types[i].name || typeKey;
  return typeKey;
}

function bankQuestionById(id) {
  var all = bankAllQuestions();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}

function bankFindByStem(stem) {
  var all = bankAllQuestions();
  var needle = String(stem || '').replace(/\s+/g, '');
  for (var i = 0; i < all.length; i++) {
    var s = String(all[i].stem || '').replace(/\s+/g, '');
    if (s && (s.indexOf(needle) === 0 || needle.indexOf(s) === 0)) return all[i];
  }
  return null;
}

// S5：卡片派生题拿不到真实题号时，数据侧写占位符 '未编号'（与 tools/bank-cv.mjs 的 CARD_NO_UNKNOWN 同字面量）。
// 界面一律经 bankNoText 过滤 —— 既不再把内部卡片 id（「卡片 pd09」）渲染出来，也不渲染占位符本身。
var BANK_NO_UNKNOWN = '未编号';
function bankNoText(q) {
  var no = q && q.no;
  if (no == null || no === '' || no === BANK_NO_UNKNOWN) return '';
  return String(no);
}

// 题号里的序号（纯函数）：题库题号形如「一(9)」「二(13)」「一、(20 分)」，取其中的阿拉伯数字；
// 卡片派生题的「未编号」等取不到序号 → Infinity（列表里排在同年最后）。只用于排序，不参与渲染。
function bankNoOrder(q) {
  var t = bankNoText(q);
  if (!t) return Infinity;
  var m = t.match(/\((\d+)\)/);
  if (m) return Number(m[1]);
  m = t.match(/(\d+)/);
  return m ? Number(m[1]) : Infinity;
}

// 题目「可纳入错题本」的载体：题型 + 钩子（wrongId 便于回跳定位）
// t32：卡片派生题没有真题册文件，来源串回退到 src.card/note（不渲染 undefined）
// S5：卡片派生题的来源串改为「年份 · 题号」（题号取不到则只留年份；再退一步才写「卡片例题」，绝不出现卡片 id）
// T148：真题侧不再渲染 src.file 的库内文件名（形如「参考文件/真题/…/*.pdf · 一(2)」——那是开发期的取证件路径，
//   对学生没有意义），一律给「院校/卷 · 年份 · 题号」，与题库列表页徽标同源（院校经 bankYearSourceLabel 去掉
//   尾部「<年份> 年」，避免与年份段重复）；src.note 的取证说明同样不再渲染。题号取不到时跳过，不渲染占位符。
function bankSourceText(q) {
  var s = q && q.src;
  if (!s) return '';
  if (s.card) {
    var cardBits = [q.year, bankNoText(q)].filter(function (v) { return v != null && v !== ''; });
    return cardBits.length ? cardBits.join(' · ') : '卡片例题';
  }
  var school = bankYearSourceLabel(q.year, q.school || '') || bankSchoolLabel(q);
  var bits = [school, q.year, bankNoText(q)].filter(function (v) { return v != null && v !== ''; });
  return bits.length ? bits.join(' · ') : '';
}

function bankBuildCard(q) {
  var tagText = (q.tags || []).map(function (id) { return bankTagTitle(q.subject, id) || id; }).join(' · ');
  var head = [q.subjectLabel, q.year, bankNoText(q)].filter(function (v) { return v != null && v !== ''; }).join(' ');
  return {
    title: head + ' · ' + q.typeName,
    question: q.stem,
    answer: q.answer,
    questionHtml: q.stem,
    answerHtml: q.answer,
    tags: tagText,
    source: bankSourceText(q),
    wrongId: 'bank_' + q.id
  };
}

// 一键加入错题本（复用 wrong.mjs 的现有机制，不重复实现）
function bankAddToWrong(q) {
  if (typeof markAsWrong !== 'function') {
    if (typeof toast === 'function') toast('错题本模块尚未就绪');
    return;
  }
  var ex = {
    q: q.stem,
    a: q.answer,
    src: bankSourceText(q),
    id: 'bank_' + q.id,
    subject: q.subject,
    year: q.year,
    no: bankNoText(q),
    type: q.type,
    tags: (q.tags || []).slice()
  };
  markAsWrong(ex, 'bank:' + q.id);
}

// 从错题本点回题库该题（wrong.mjs 的浏览页会调）。
// 范围＝全局学科选择器：题目属于别的科目时先切全局学科（src/actions.mjs 的 switchSubject），
// 它内部会 resetSessionState()（清 bankOpen）并异步重渲染，所以 bankOpen 必须在切换之后再写。
function bankOpenFromWrong(q) {
  var direct = q && q.id && bankQuestionById(q.id);
  var hit = direct || bankFindByStem((q && (q.q || q.question)) || '');
  if (hit) {
    if (hit.subject !== bankCurrentSubjectId() && typeof switchSubject === 'function') {
      switchSubject(hit.subject);
    }
    bankOpen = hit.id;
    if (typeof currentView !== 'undefined') currentView = 'bank';
    if (typeof currentModule !== 'undefined') currentModule = 'cards';
    if (typeof renderApp === 'function') renderApp();
    return true;
  }
  if (typeof toast === 'function') toast('题库中未找到该题');
  return false;
}

// ---- 视图 ----

// 全局学科不在三科内（全库 25 科里另外 22 科没有题库数据）时的空状态：
// 题库没有页内学科选择器，切学科只能走顶部全局选择器，这里把它指出来。
function bankSubjectEmpty() {
  var labels = [];
  var ids = BANK_SUBJECT_ORDER;
  for (var i = 0; i < ids.length; i++) {
    labels.push((BANK_SUBJECT_META[ids[i]] || {}).label || ids[i]);
  }
  return el('div', 'bank-empty bank-empty-subject',
    '当前学科暂无题库数据 · 用顶部学科选择器切到 ' + labels.join(' / '));
}

// T180：题库数据按需加载 —— 三个 bank 文件共 2.06 MB，index.html 已移出首屏。
// 进入题库时并行加载尚缺的脚本；失败显示重试入口，不自动循环请求。
var bankLoadAttempted = false;
var bankLoadPending = false;
var bankLoadFailed = {};
var bankListScrollY = 0;
function bankEnsureData(onDone) {
  if (typeof document === 'undefined' || bankLoadAttempted || bankLoadPending) return false;
  bankLoadAttempted = true;
  bankLoadPending = true;
  var missing = BANK_SUBJECT_ORDER.filter(function (sid) { return !bankData(sid); });
  var left = missing.length;
  var settled = false;
  if (!left) { bankLoadPending = false; if (onDone) onDone(); return false; }
  var finish = function () {
    left -= 1;
    if (left > 0 || settled) return;
    settled = true;
    bankLoadPending = false;
    try { onDone(); } catch (e) {}
  };
  missing.forEach(function (sid) {
    var s = document.createElement('script');
    s.src = 'data/bank_' + sid + '.js';
    s.async = true;
    s.onload = function () { delete bankLoadFailed[sid]; finish(); };
    s.onerror = function () { bankLoadFailed[sid] = true; finish(); };
    document.head.appendChild(s);
  });
  return true;
}

// 单科题库按需加载：卡片详情要按标签索引题目，但首屏不加载 2 MB 题库。
// 只加载当前学科的一个文件；失败也只尝试一次，由调用方显示空态。
var bankSubjectAttempted = {};
var bankSubjectLoading = {};
/** 该科是否有题库文件（见 BANK_SUBJECT_ORDER）；无题库的科目不要调 bankEnsureSubject，否则 onDone 会被同步触发。 */
function bankSubjectLoadable(subjectId) { return BANK_SUBJECT_ORDER.indexOf(subjectId) >= 0; }

function bankEnsureSubject(subjectId, onDone) {
  if (typeof document === 'undefined') return false;
  if (BANK_SUBJECT_ORDER.indexOf(subjectId) < 0) { if (onDone) onDone(); return false; }
  if (bankData(subjectId)) { if (onDone) onDone(); return false; }
  if (bankSubjectLoading[subjectId]) {
    if (onDone) bankSubjectLoading[subjectId].push(onDone);
    return true;
  }
  if (bankSubjectAttempted[subjectId]) return false;
  bankSubjectAttempted[subjectId] = true;
  bankSubjectLoading[subjectId] = onDone ? [onDone] : [];
  var s = document.createElement('script');
  s.src = 'data/bank_' + subjectId + '.js';
  s.async = true;
  s.onload = s.onerror = function () {
    var callbacks = bankSubjectLoading[subjectId] || [];
    delete bankSubjectLoading[subjectId];
    callbacks.forEach(function (callback) { try { callback(); } catch (e) {} });
  };
  document.head.appendChild(s);
  return true;
}

// 卡片 → 题库引用索引：按卡 id 归并所有 tags（跨科 stats:<id> 也归到该 id）。
// 题库懒加载，未加载返回 null；加载后按 bank 对象缓存，题库重载自动重建。
var bankRefCache = {};
function bankRefIndex(sid) {
  var bank = bankData(sid);
  if (!bank) return null;
  var hit = bankRefCache[sid];
  if (hit && hit.bank === bank) return hit.set;
  var set = {};
  var qs = bank.questions || [];
  for (var i = 0; i < qs.length; i++) {
    var tags = qs[i].tags || [];
    for (var j = 0; j < tags.length; j++) {
      var str = String(tags[j]);
      var id = str.indexOf(':') > 0 ? str.slice(str.indexOf(':') + 1) : str;
      if (id) set[id] = (set[id] || 0) + 1;
    }
  }
  bankRefCache[sid] = { bank: bank, set: set };
  return set;
}

/**
 * 该卡是否有题库真题引用：true / false；题库尚未加载返回 null（UI 不显示角标）。
 * 统计科的跨科引用在数三题库里，缺 bank_math3 时返回 null 并触发按需加载。
 */
function bankHasCardRef(id, sid) {
  var set = bankRefIndex(sid);
  if (!set) return null;
  if (set[id]) return true;
  if (sid === 'stats') {
    var m3 = bankRefIndex('math3');
    if (!m3) {
      if (typeof bankEnsureSubject === 'function') {
        bankEnsureSubject('math3', function () { if (typeof renderApp === 'function') renderApp(); });
      }
      return null;
    }
    return !!m3[id];
  }
  return false;
}

// 诊断入口：题库引用查询（供界面探针 / 控制台核对角标判定）
if (typeof window !== 'undefined') window.AthenaBank = { hasCardRef: bankHasCardRef, refIndex: bankRefIndex };

// 诊断入口：题库引用查询（供界面探针 / 控制台核对角标判定）
if (typeof window !== 'undefined') window.AthenaBank = { hasCardRef: bankHasCardRef, refIndex: bankRefIndex };

// 卡片 → 题库题目索引（按标签）。未加载返回 null，已加载无题返回 []。
function bankQuestionsForCard(cardId, subjectId) {
  if (!cardId || !subjectId) return [];
  var bank = bankData(subjectId);
  if (!bank) return null;
  var out = [];
  for (var i = 0; i < bank.questions.length; i++) {
    var q = bank.questions[i];
    if ((q.tags || []).indexOf(cardId) >= 0) out.push(q);
  }
  out.sort(function (a, b) {
    var ya = Number(a.year) || 0, yb = Number(b.year) || 0;
    if (ya !== yb) return yb - ya;
    return bankNoOrder(a) - bankNoOrder(b);
  });
  return out;
}

function bankLoading(app) {
  var loading = el('div', 'bank-empty');
  loading.setAttribute('role', 'status');
  loading.appendChild(el('span', null, '题库数据加载中…'));
  var progress = el('progress', 'wait-progress');
  progress.setAttribute('aria-label', '题库数据加载中');
  loading.appendChild(progress);
  app.appendChild(loading);
}

function renderBank() {
  if (typeof document === 'undefined') return null;
  var app = document.getElementById('app');
  if (!app) return null;
  app.innerHTML = '';
  // 每次重渲染都重建筛选控件，旧弹层节点已随 innerHTML 丢弃，展开态同步归零
  bankSelectOpen = null;
  var available = bankAvailableSubjects();
  var sid = bankCurrentSubjectId();
  if (sid && !bankData(sid) && !bankLoadAttempted) {
    // 三个脚本并行拉取；完成后由 renderApp 按当前视图重渲染（若用户已切走也不会强制回题库）
    bankEnsureData(function () { renderApp(); });
    bankLoading(app);
    return app;
  }
  if (sid && !bankData(sid) && bankLoadPending) {
    bankLoading(app);
    return app;
  }
  if (sid && !bankData(sid)) {
    var empty = el('div', 'bank-empty bank-load-error');
    empty.appendChild(el('p', null, '题库加载失败，请检查网络后重试。'));
    var retry = el('button', 'btn', '重新加载题库'); retry.type = 'button';
    retry.setAttribute('data-action', 'bankRetry'); empty.appendChild(retry);
    app.appendChild(empty);
    return app;
  }
  // 学科范围恒等于全局学科选择器：三科外不出筛选区，也不残留上一科的题目
  if (!sid) {
    const guide=window.ATHENA_GUIDES?.subjects?.[currentSubjectId];
    if (guide?.papers?.length) {
      const links=el('section','bank-view external-papers');
      links.append(el('h2','workspace-title','历年回忆资料'),el('small','muted','非官方整理 · 联网阅读'));
      for (const paper of guide.papers) {
        if (!paper.url.startsWith('https://')) continue;
        const link=el('a','subject-guide-resource',paper.title+' ↗');
        link.href=paper.url;
        link.target='_blank';
        link.rel='noopener noreferrer';
        links.append(link);
      }
      const practice=chapterAssessment(BASE_SUBJ);
      if (practice) links.append(practice);
      app.append(links);
    } else app.appendChild(bankSubjectEmpty());
    return app;
  }
  var q = bankOpen ? bankQuestionById(bankOpen) : null;
  if (q) app.appendChild(bankDetailNode(q));
  else app.appendChild(bankListPage());
  return app;
}

function bankListPage() {
  var sid = bankCurrentSubjectId();
  var wrap = el('div', 'bank-view');
  wrap.appendChild(bankHeader());

  bankNormalizeTypeFilter(sid);
  bankNormalizeYearFilter(sid); // t14：年份/卷 值不在本学科选项里（切换学科后残留）时回全选态自愈
  // 概览区恒为「本科目总量」口径（读全库，不随筛选变化）；筛选命中数是单独一行活数。
  var totals = bankSubjectTotals();
  var rows = bankFilteredQuestions();

  wrap.appendChild(bankHitLine(rows.length, bankSubjectTotal(totals, sid)));
  wrap.appendChild(bankFilters(rows));

  var toolbar = el('div', 'bank-toolbar');
  var scope = el('div', 'bank-count', bankScopeText(sid, totals));
  scope.setAttribute('data-bank-scope', sid);
  scope.setAttribute('data-bank-scope-total', String(bankSubjectTotal(totals, sid)));
  toolbar.appendChild(scope);
  toolbar.appendChild(bankSortBar());
  var reset = el('button', 'bank-reset', '重置筛选');
  reset.setAttribute('type', 'button');
  reset.setAttribute('data-action', 'bankReset');
  toolbar.appendChild(reset);
  wrap.appendChild(toolbar);

  if (!rows.length) {
    wrap.appendChild(el('div', 'bank-empty', '没有满足当前筛选条件的题目。'));
    return wrap;
  }
  var list = el('div', 'bank-list');
  for (var i = 0; i < rows.length; i++) list.appendChild(bankItemNode(rows[i]));
  wrap.appendChild(list);
  return wrap;
}

// 概览区第二行：当前筛选命中数（活数）。与科目卡片的「总量」口径成对出现，两者语义分明。
function bankHitLine(hits, total) {
  var line = el('div', 'bank-hit' + (hits === total ? '' : ' is-filtered'));
  line.setAttribute('data-bank-hits', String(hits));
  line.setAttribute('data-bank-total', String(total));
  line.appendChild(el('span', 'bank-hit-text', bankHitText(hits, total)));
  return line;
}

// 标题行：图标 + 「题库 · 真题」+ 当前学科（学科由顶部全局学科选择器决定，页内不再重复选择）
function bankHeader() {
  var head = el('div', 'bank-head');
  var title = el('div', 'bank-title workspace-title');
  if (typeof icon === 'function') title.appendChild(icon('bank'));
  title.appendChild(el('span', 'bank-title-text', '题库 · 真题'));
  head.appendChild(title);
  var sid = bankCurrentSubjectId();
  var meta = BANK_SUBJECT_META[sid] || {};
  head.appendChild(el('div', 'bank-head-scope', ((meta.label || sid || '') + ' · 真题')));
  return head;
}

// 五组并列筛选（题型 / 知识点 / 难度≥ / 年份·卷 / 题型频率）——自定义下拉：trigger button + 弹层 listbox。
// 原生 <select> 的 <option> 只吃纯文本，知识点标签标题里的公式（math3 13 / econ 3 / stats 4 条含 $）
// 在选项里只能原样显示，故自建控件，选项文本一律经 texEl → renderTex 渲染：
//   .bank-filter > label.bank-filter-label[for] + button.bank-select.bank-select-<key>
//     + .bank-select-menu[role=listbox] > button.bank-select-option[role=option]
// 语义类 .bank-select / .bank-select-option 与 data-arg 口径（key=value）保持 t17/t20 不变。
// 选项带 data-action="bankFilter" + data-arg，选中后由 actions.mjs 的全局 click 委托派发既有
// bankFilter 动作与既有参数名（type= / tag= / star=）：不新增 action 名，状态改写与重渲染仍收口在
// actions.mjs（原生控件无法携带随选择变化的 data-arg 才需要旧 change 直派，自建控件已无此限制）。
// 展开/收起、选择后关闭、点控件外关闭、Esc 关闭都在本模块收口。
var bankSelectOpen = null; // 同一时刻只展开一个下拉（{field, trigger, menu}）
var bankSelectDismissBound = false;
var bankKeyboardReturnKey = null;

// 弹层按可见空间选择向上或向下，并避开吸顶导航与底栏。
function bankPositionSelect(trigger, menu) {
  if (typeof window === 'undefined' || typeof document === 'undefined' ||
      !document.documentElement ||
      !trigger || !menu || !trigger.getBoundingClientRect || !menu.style) return;
  var view = window.visualViewport;
  var top = view ? view.offsetTop : 0;
  var bottom = view ? view.offsetTop + view.height : window.innerHeight;
  ['header', '.subnav'].forEach(function (selector) {
    var node = document.querySelector(selector);
    if (node && node.offsetHeight) top = Math.max(top, node.getBoundingClientRect().bottom);
  });
  var dock = document.getElementById('dock');
  if (dock && dock.offsetHeight) bottom = Math.min(bottom, dock.getBoundingClientRect().top);
  var rect = trigger.getBoundingClientRect();
  var below = Math.max(0, bottom - rect.bottom - 12);
  var above = Math.max(0, rect.top - top - 12);
  var wanted = Math.min(menu.scrollHeight || 280, 280);
  var up = below < wanted && above > below;
  menu.classList.toggle('opens-up', up);
  menu.style.maxHeight = Math.floor(up ? above : below) + 'px';
}

function bankCloseSelect() {
  if (!bankSelectOpen) return;
  var menu = bankSelectOpen.menu;
  var trigger = bankSelectOpen.trigger;
  bankSelectOpen = null;
  if (menu) {
    menu.className = 'bank-select-menu';
    menu.setAttribute('aria-hidden', 'true');
    if (menu.style) menu.style.maxHeight = '';
  }
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
}

// 键盘或辅助技术选择后，列表会重渲染；焦点回到对应的筛选按钮。
function bankRestoreFilterFocus(key) {
  if (bankKeyboardReturnKey !== key) { bankKeyboardReturnKey = null; return; }
  bankKeyboardReturnKey = null;
  var trigger = document.getElementById('bank-filter-' + key);
  if (trigger && typeof trigger.focus === 'function') {
    try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
  }
}

function bankOpenSelect(field, trigger, menu) {
  bankCloseSelect();
  bankSelectOpen = { field: field, trigger: trigger, menu: menu };
  menu.className = 'bank-select-menu is-open';
  menu.setAttribute('aria-hidden', 'false');
  trigger.setAttribute('aria-expanded', 'true');
  bankPositionSelect(trigger, menu);
}

// 文档级关闭：点击落在控件之外 → 收起；Esc → 收起并把焦点还给 trigger（只绑定一次）
function bankBindSelectDismiss() {
  if (bankSelectDismissBound) return;
  if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
  bankSelectDismissBound = true;
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    var reposition = function () {
      if (bankSelectOpen) bankPositionSelect(bankSelectOpen.trigger, bankSelectOpen.menu);
    };
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, { passive: true });
    if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
      window.visualViewport.addEventListener('resize', reposition);
    }
  }
  document.addEventListener('click', function (ev) {
    if (!bankSelectOpen) return;
    var t = ev && ev.target;
    if (t && bankSelectOpen.field && bankSelectOpen.field.contains && bankSelectOpen.field.contains(t)) return;
    bankCloseSelect();
  });
  document.addEventListener('keydown', function (ev) {
    if (!bankSelectOpen) return;
    var k = ev && ev.key;
    if (k !== 'Escape' && k !== 'Esc') return;
    var trigger = bankSelectOpen.trigger;
    bankCloseSelect();
    if (trigger && typeof trigger.focus === 'function') trigger.focus();
  });
}

function bankFilterField(labelText, key, options, current) {
  var field = el('div', 'bank-filter bank-filter-' + key);
  var id = 'bank-filter-' + key;
  var lab = el('label', 'bank-filter-label', labelText);
  lab.setAttribute('for', id);
  lab.setAttribute('id', id + '-label');
  field.appendChild(lab);

  var value = bankSelectValue(options, current);
  var label = '';
  for (var k = 0; k < options.length; k++) if (String(options[k].value) === value) { label = options[k].label; break; }

  var trigger = el('button', 'bank-select bank-select-' + key);
  trigger.setAttribute('type', 'button');
  trigger.setAttribute('id', id);
  trigger.setAttribute('data-bank-facet', key);
  trigger.setAttribute('data-arg', key + '=' + value); // 供调试/测试观察当前筛选参数
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', id + '-list');
  trigger.setAttribute('aria-labelledby', id + '-label ' + id + '-value');
  var currentText = texEl('span', 'bank-select-text', label);
  currentText.setAttribute('id', id + '-value');
  trigger.appendChild(currentText);
  trigger.appendChild(el('span', 'bank-select-caret', '▾'));
  field.appendChild(trigger);

  var menu = el('div', 'bank-select-menu');
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('id', id + '-list');
  menu.setAttribute('aria-label', labelText);
  menu.setAttribute('data-bank-menu', key);
  menu.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < options.length; i++) {
    var o = options[i];
    var v = String(o.value);
    if (o.disabled) {
      // 上限外的知识点：只做提示不可选（语义同原 disabled <option>），不进 data-action 委托
      var more = texEl('div', 'bank-select-option bank-select-option-more', o.label);
      more.setAttribute('aria-disabled', 'true');
      menu.appendChild(more);
      continue;
    }
    var op = texEl('button', 'bank-select-option' + (v === value ? ' is-selected' : ''), o.label);
    op.setAttribute('type', 'button');
    op.setAttribute('role', 'option');
    op.setAttribute('data-value', v);
    op.setAttribute('data-arg', key + '=' + v); // 派发口径与旧 change 的 key+'='+value 一致
    op.setAttribute('data-action', 'bankFilter');
    op.setAttribute('aria-selected', v === value ? 'true' : 'false');
    op.addEventListener('click', function (event) {
      bankKeyboardReturnKey = event && event.detail === 0 ? key : null;
      bankCloseSelect();
    }); // 选择后关闭（状态改写仍归 actions.mjs）
    menu.appendChild(op);
  }
  field.appendChild(menu);

  trigger.addEventListener('click', function () {
    if (bankSelectOpen && bankSelectOpen.menu === menu) { bankCloseSelect(); return; }
    bankOpenSelect(field, trigger, menu);
  });
  trigger.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (!bankSelectOpen || bankSelectOpen.menu !== menu) bankOpenSelect(field, trigger, menu);
    var selected = menu.querySelector('[role="option"][aria-selected="true"]');
    var fallback = menu.querySelector('[role="option"]');
    if (selected || fallback) (selected || fallback).focus();
  });
  menu.addEventListener('keydown', function (event) {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(event.key) < 0) return;
    var choices = Array.prototype.slice.call(menu.querySelectorAll('button[role="option"]'));
    if (!choices.length) return;
    var index = choices.indexOf(document.activeElement);
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = choices.length - 1;
    else if (event.key === 'ArrowDown') index = Math.min(choices.length - 1, index + 1);
    else index = Math.max(0, index < 0 ? choices.length - 1 : index - 1);
    event.preventDefault();
    choices[index].focus();
  });
  bankBindSelectDismiss();
  return field;
}

function bankFilters(rows) {
  var box = el('div', 'bank-filters');
  box.appendChild(bankFilterField('题型', 'type', bankTypeOptions(bankCurrentSubjectId()), bankType));
  var tagOptions = bankTagOptions(rows, bankTag);
  var hidden = bankTagOptionHidden(rows, bankTag);
  if (hidden > 0) {
    tagOptions = tagOptions.concat([
      { value: '__more', label: '其余 ' + hidden + ' 个知识点（缩小筛选后可见）', disabled: true }
    ]);
  }
  box.appendChild(bankFilterField('知识点', 'tag', tagOptions, bankTag));
  box.appendChild(bankFilterField('难度（≥）', 'star', bankStarOptions(), bankStar));
  // t14：年份/卷 追加在难度之后——既有三组的顺序与语义不变（新增维度只追加，不重排）
  box.appendChild(bankFilterField('年份/卷', 'year', bankYearOptions(bankCurrentSubjectId()), bankYear));
  box.appendChild(bankFilterField('题型频率', 'frequency', bankFrequencyOptions(bankCurrentSubjectId()), bankFrequency));
  return box;
}

function bankItemNode(q) {
  var item = el('div', 'bank-item' + (bankOpen === q.id ? ' is-open' : ''));
  item.setAttribute('data-bank-id', q.id);

  var main = el('div', 'bank-item-main');
  main.setAttribute('data-action', 'bankOpen');
  main.setAttribute('data-arg', q.id);
  main.setAttribute('role', 'button');
  main.setAttribute('tabindex', '0');

  var top = el('div', 'bank-item-top');
  // 来源只留徽标：「院校 · 年度 · 题号」（院校取 q.school，数据侧尚未补时回退科目名）
  // 徽标文案一律经 texEl → renderTex（科目名/题型名可能是含 $ 的知识点名），不再用纯文本 el
  // t32：卡片派生题可能缺 year/school（无四位年份的例题一律不入库；此处只做防御，缺则跳过该徽标，不渲染 undefined）
  var schoolLabel = bankYearSourceLabel(q.year, q.school || '') || bankSchoolLabel(q);
  if (schoolLabel) top.appendChild(texEl('span', 'bank-badge bank-badge-school', schoolLabel));
  var yearNo = [q.year, bankNoText(q)].filter(function (v) { return v != null && v !== ''; }).join(' · ');
  if (yearNo) top.appendChild(texEl('span', 'bank-badge bank-badge-year', yearNo));
  top.appendChild(texEl('span', 'bank-badge bank-badge-type', q.typeName));
  var tstar = texEl('span', 'bank-badge bank-badge-freq bank-star' + q.typeStars, bankStars(q.typeStars));
  tstar.setAttribute('title', '题型出现频率（按当前题库统计）');
  top.appendChild(tstar);
  var dstar = texEl('span', 'bank-badge bank-badge-diff bank-star' + bankStarLevel(q.star), bankStars(q.star));
  dstar.setAttribute('title', '题目难度星级');
  top.appendChild(dstar);
  main.appendChild(top);

  var stem = texEl('div', 'bank-stem', q.stem);
  main.appendChild(stem);

  // 列表展示完整选项，答案与正确项标记只在详情中显示。
  if (Array.isArray(q.options) && q.options.length) {
    var choices = el('div', 'bank-options bank-options-preview');
    q.options.forEach(function (option, index) {
      var choice = el('div', 'bank-option');
      choice.appendChild(el('span', 'bank-option-letter', '(' + String.fromCharCode(65 + index) + ')'));
      choice.appendChild(texEl('span', 'bank-option-text', option));
      choices.appendChild(choice);
    });
    main.appendChild(choices);
  }

  var tags = el('div', 'bank-tag-row');
  var list = q.tags || [];
  for (var i = 0; i < Math.min(4, list.length); i++) {
    var tag = texEl('button', 'bank-tag bank-tag-link', bankTagTitle(q.subject, list[i]) || list[i]);
    tag.setAttribute('type', 'button');
    tag.setAttribute('title', bankTagCat(q.subject, list[i]) + ' · 查阅知识点');
    tag.setAttribute('data-action', 'trace');
    tag.setAttribute('data-trace-source', 'bank');
    tag.setAttribute('data-trace-owner', q.id);
    tag.setAttribute('data-arg', list[i]);
    tags.appendChild(tag);
  }
  if (list.length > 4) tags.appendChild(texEl('span', 'bank-tag bank-tag-more', '+' + (list.length - 4)));
  main.appendChild(tags);
  item.appendChild(main);

  var actions = el('div', 'bank-item-actions');
  var st = bankWrongState(q);
  var mark = el('button', 'bank-btn bank-btn-wrong' + (st.inBook ? ' is-in' : ''), st.inBook ? '已在错题本' : '加入错题本');
  mark.setAttribute('type', 'button');
  mark.setAttribute('data-action', 'bankAddWrong');
  mark.setAttribute('data-arg', q.id);
  actions.appendChild(mark);
  var openBtn = el('button', 'bank-btn bank-btn-detail', '详情');
  openBtn.setAttribute('type', 'button');
  openBtn.setAttribute('data-action', 'bankOpen');
  openBtn.setAttribute('data-arg', q.id);
  actions.appendChild(openBtn);
  item.appendChild(actions);
  return item;
}

function bankDetailNode(q) {
  var wrap = el('div', 'bank-view bank-detail');
  wrap.appendChild(bankHeader());

  var bar = el('div', 'bank-detail-bar');
  var back = el('button', 'bank-back', '← 返回题库列表');
  back.setAttribute('type', 'button');
  back.setAttribute('data-action', 'bankBack');
  bar.appendChild(back);
  var prev = el('button', 'bank-btn bank-btn-nav', '上一题');
  prev.setAttribute('type', 'button');
  prev.setAttribute('data-action', 'bankStep');
  prev.setAttribute('data-arg', '-1');
  bar.appendChild(prev);
  var next = el('button', 'bank-btn bank-btn-nav', '下一题');
  next.setAttribute('type', 'button');
  next.setAttribute('data-action', 'bankStep');
  next.setAttribute('data-arg', '1');
  bar.appendChild(next);
  wrap.appendChild(bar);

  var body = el('div', 'bank-detail-body');
  var top = el('div', 'bank-item-top');
  // 来源只留徽标：「院校 · 年度 · 题号」（院校取 q.school，数据侧尚未补时回退科目名）
  // 徽标文案一律经 texEl → renderTex（与列表页同款）；t32 起 year/school 缺失时跳过该徽标（不渲染 undefined/空行）
  var schoolLabel = bankYearSourceLabel(q.year, q.school || '') || bankSchoolLabel(q);
  if (schoolLabel) top.appendChild(texEl('span', 'bank-badge bank-badge-school', schoolLabel));
  var yearNo = [q.year, bankNoText(q)].filter(function (v) { return v != null && v !== ''; }).join(' · ');
  if (yearNo) top.appendChild(texEl('span', 'bank-badge bank-badge-year', yearNo));
  top.appendChild(texEl('span', 'bank-badge bank-badge-type', q.typeName));
  top.appendChild(texEl('span', 'bank-badge bank-badge-freq bank-star' + q.typeStars, bankStars(q.typeStars)));
  top.appendChild(texEl('span', 'bank-badge bank-badge-diff bank-star' + bankStarLevel(q.star), bankStars(q.star) + ' 难度'));
  body.appendChild(top);

  body.appendChild(texEl('div', 'bank-stem bank-stem-detail', q.stem));

  var opt = q.options;
  var hasOpts = !!(opt && opt.length);
  // 选择题：字母表由 options 下标派生（数据侧不加字段），正确项按 answer 派生的字母标记
  var letter = hasOpts ? bankChoiceLetter(q) : null;
  if (hasOpts) {
    var ol = el('div', 'bank-options');
    for (var i = 0; i < opt.length; i++) {
      var optLetter = String.fromCharCode(65 + i);
      var row = el('div', 'bank-option' + (letter === optLetter ? ' is-answer' : ''));
      row.setAttribute('data-option-letter', optLetter);
      row.appendChild(el('span', 'bank-option-letter', '(' + optLetter + ')'));
      row.appendChild(texEl('span', 'bank-option-text', opt[i]));
      ol.appendChild(row);
    }
    body.appendChild(ol);
  }

  body.appendChild(el('div', 'bank-sec-title', '答案与解析'));
  // 显式答案标识：只在选择题且字母解析成功时出现（无 options 的题行为不变，也不显示空标识）
  if (letter) {
    var ansLetter = el('div', 'bank-answer-letter', '答案：' + letter);
    ansLetter.setAttribute('data-answer-letter', letter);
    body.appendChild(ansLetter);
  }
  body.appendChild(texEl('div', 'bank-answer', q.answer));
  const file = typeof q.src?.file === 'string' ? q.src.file : '';
  const ocw = q.src?.license && file.startsWith('https://ocw.mit.edu/courses/');
  const stern = /^https:\/\/pages\.stern\.nyu\.edu\/~adamodar\/pdfiles\/cfexams\/(?:CFQuiz[1-3]Spr2[345]|prqz3)\.pdf$/.test(file);
  const original = stern || /^https:\/\/ocw\.mit\.edu\/courses\/15-402-finance-theory-ii-spring-2003\/[a-z0-9_]+\.pdf$/i.test(file) || /^https:\/\/(?:(?:yz\.jnu|gs\.njust|gs\.nau)\.edu\.cn\/_upload\/article\/files|www\.yz\.sdu\.edu\.cn\/__local|economics\.northwestern\.edu\/graduate|filestore\.aqa\.org\.uk\/sample-papers-and-mark-schemes)\/[a-z0-9_/-]+\.pdf$/i.test(file);
  if (original || ocw) {
    const cite = el('details','bank-attribution');
    cite.appendChild(el('summary','',original ? '原卷与解析说明 · '+q.src.author : '原卷与许可 · MIT OpenCourseWare'));
    cite.appendChild(el('p','',(original ? '' : q.src.author+' · ')+q.school+' · '+q.src.no+' · '+q.src.note));
    const sources = [[q.src.file,'原卷 PDF']];
    if (ocw) sources.push(['https://creativecommons.org/licenses/by-nc-sa/4.0/',q.src.license]);
    for (const [url,label] of sources) {
      const a=el('a','btn small',label);
      a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; cite.appendChild(a);
    }
    body.appendChild(cite);
  }

  // 另解（t32）：卡片派生题的第二解 a2 → bankAltAnswer。只在存在时渲染，缺则整块省略。
  if (q.altAnswer) {
    body.appendChild(el('div', 'bank-sec-title', '另解'));
    body.appendChild(texEl('div', 'bank-alt-answer', q.altAnswer));
  }

  if (q.hint) {
    body.appendChild(el('div', 'bank-sec-title', '提示'));
    body.appendChild(texEl('div', 'bank-hint', q.hint));
  }

  var tagBox = el('div', 'bank-tag-row bank-tag-row-detail');
  var tags = q.tags || [];
  for (var j = 0; j < tags.length; j++) {
    var tagParts = bankTagParts(q.subject, tags[j]);
    var tag = texEl('button', 'bank-tag bank-tag-link', bankTagTitle(q.subject, tags[j]) || tagParts.id);
    tag.setAttribute('type', 'button');
    tag.setAttribute('title', bankTagCat(q.subject, tags[j]) + ' · 查阅知识点');
    tag.setAttribute('data-action', 'trace');
    tag.setAttribute('data-trace-source', 'bank');
    tag.setAttribute('data-trace-owner', q.id);
    tag.setAttribute('data-arg', tags[j]);
    tagBox.appendChild(tag);
  }
  body.appendChild(tagBox);

  // 来源区已移除（t17）：来源只留在顶部徽标（院校 · 年度 · 题号）里。
  // 数据里的 q.src（文件/页码/题号/note）保留不动，供数据侧审计（t19）与 2.2.0 全量入库使用。

  var noteBox = el('div', 'notes-box');
  noteBox.appendChild(el('div', 'mini-label', '我的笔记（思路 / 补充 / 易错点）'));
  var note = el('textarea', 'card-notes');
  note.placeholder = '记录这道题的思路、易错点或补充…';
  note.value = bankNoteGet(q.id);
  note.addEventListener('input', function () { bankNoteSet(q.id, note.value); });
  noteBox.appendChild(note);
  // 共享预览函数在 render.mjs（拼接进同一 IIFE）；题库单测隔离加载本模块时缺该依赖，跳过预览不影响笔记。
  if (typeof notePreviewElement === 'function') noteBox.appendChild(notePreviewElement(note));
  body.appendChild(noteBox);

  var actions = el('div', 'bank-detail-actions');
  var st = bankWrongState(q);
  var mark = el('button', 'bank-btn bank-btn-wrong' + (st.inBook ? ' is-in' : ''), st.inBook ? '已在错题本（点按定位）' : '加入错题本');
  mark.setAttribute('type', 'button');
  mark.setAttribute('data-action', 'bankAddWrong');
  mark.setAttribute('data-arg', q.id);
  actions.appendChild(mark);
  body.appendChild(actions);

  wrap.appendChild(body);
  return wrap;
}

// 单测导出（tools/build.mjs 的 STRIP 会剥离，浏览器端 app.js 不含此行）
export {
  bankStarLevel, bankStars, bankTypeStars, bankTypeFrequency,
  bankTagCat, bankTagTitle, bankMatch, bankAllQuestions, bankFilteredQuestions,
  bankData, bankSubjectData,
  // t14：错题本状态判定（口径与 wrong.mjs 入库查重同源）
  bankSameQuestion, bankLookupWrongEntry, bankWrongState,
  // t15：概览总量口径 / 当前筛选命中
  bankTypeSelected, bankCurrentFilter,
  bankSubjectTotals, bankSubjectTotal, bankSubjectTypeCount, bankHitText, bankScopeText,
  // t17：学科范围＝全局学科选择器 / 下拉选项（t14 起含年份·卷）/ 徽标院校回退
  bankCurrentSubjectId, bankNormalizeTypeFilter,
  bankTypeOptions, bankTagRanking, bankTagOptions, bankTagOptionHidden, bankStarOptions,
  bankSelectValue, bankSchoolLabel,
  // t14：年份/卷 维度（选项派生 + 谓词 + 选中态自愈）
  bankYearSelected, bankYearSourceLabel, bankYearRows, bankYearOptions, bankNormalizeYearFilter,
  // t7：选择题答案字母（渲染「答案：X」标识与正确项 is-answer 标记用，口径同期望答案护栏）
  bankChoiceLetter,
  // T148：题目来源串（错题本「📚 来源」）——真题侧只给「院校/卷 · 年份 · 题号」，不渲染库内文件名
  bankNoText, bankSourceText
};
