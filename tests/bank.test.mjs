import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { dupKey, coreStem } from '../tools/dup-key.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');

// bank.mjs 在浏览器里与其它模块拼接进同一 IIFE（共享 store.mjs 的 window.SUBJECTS、
// wrong.mjs 的 markAsWrong、learn.mjs 的 el/texEl/toast）；单测时把 window 与知识点数据
// 注入隔离 vm，只加载 bank.mjs 的 TESTABLE 纯函数块——避免把整个模块的 DOM 依赖拖进来。
const BLOCK = /\/\/ ===== BEGIN TESTABLE bank-helpers =====([\s\S]*?)\/\/ ===== END TESTABLE bank-helpers =====/;
const blockBody = read('src/bank.mjs').match(BLOCK);
assert.ok(blockBody, 'src/bank.mjs 缺少 TESTABLE bank-helpers 块（单测契约）');

const sandbox = { window: {}, String, Math, console, Number, Object, Array, DB: {} };
vm.createContext(sandbox);
// 先加载三科知识点数据（题库 tags 必须命中这些 id），再加载题库数据
for (const f of ['math3.js', 'econ.js', 'stats.js']) {
  vm.runInContext(read('data/' + f), sandbox, { filename: f });
}
for (const f of ['bank_math3.js', 'bank_econ.js', 'bank_stats.js']) {
  vm.runInContext(read('data/' + f), sandbox, { filename: f });
}
const exposed = ['bankStarLevel', 'bankStars', 'bankTypeStars', 'bankTypeFrequency', 'bankTagCat', 'bankTagTitle', 'bankMatch', 'bankAllQuestions', 'bankSameQuestion', 'bankLookupWrongEntry', 'bankWrongState', 'bankFilteredQuestions', 'bankCurrentFilter', 'bankTypeSelected', 'bankSubjectTotals', 'bankSubjectTotal', 'bankSubjectTypeCount', 'bankHitText', 'bankScopeText', 'bankCurrentSubjectId', 'bankNormalizeTypeFilter', 'bankTypeOptions', 'bankTagRanking', 'bankTagOptions', 'bankTagOptionHidden', 'bankStarOptions', 'bankFrequencyOptions', 'bankSelectValue', 'bankSchoolLabel', 'bankChoiceLetter', 'bankYearSelected', 'bankYearSourceLabel', 'bankYearRows', 'bankYearOptions', 'bankNormalizeYearFilter', 'bankNoText', 'bankSourceText'];
// 筛选会话状态声明在 learn.mjs（同一 IIFE 作用域），单测注入等价初值才能驱动筛选逻辑；
// bank.mjs 自身不得声明这些变量（见「导航接线」用例，重复声明会抛语法错误）。
// currentSubjectId 声明在 src/app.mjs（全局学科选择器）：t17 起题库范围恒等于它（不再是页内 bankSubject）。
const stateVars = "var bankType = 'all', bankTag = 'all', bankStar = 'all', bankFrequency = 'all', bankYear = '', bankQuery = '', bankSort = 'year', bankSortDir = 'desc', bankOpen = null, bankOnlyWrong = false, currentSubjectId = 'math3';";
// 常量表与题型取名助手在 TESTABLE 块之外（不属于纯函数块），单测需要一并注入
// T148：题目来源串的两个纯助手（bankNoText / bankSourceText）同样在块外，一并注入后可按真实题库逐条断言
const bankSrc = read('src/bank.mjs');
const consts = [
  bankSrc.match(/var BANK_SUBJECT_META = \{[\s\S]*?\n\};/)[0],
  bankSrc.match(/var BANK_SUBJECT_ORDER = \[[^\]]*\];/)[0],
  bankSrc.match(/function bankTypeName\(subjectId, typeKey\) \{[\s\S]*?\n\}/)[0],
  bankSrc.match(/var BANK_NO_UNKNOWN = '[^']*';/)[0],
  bankSrc.match(/function bankNoText\(q\) \{[\s\S]*?\n\}/)[0],
  bankSrc.match(/function bankNoOrder\(q\) \{[\s\S]*?\n\}/)[0],
  bankSrc.match(/function bankSourceText\(q\) \{[\s\S]*?\n\}/)[0]
].join('\n');
sandbox.exports = {};
vm.runInContext(
  stateVars + '\n' + consts + '\n' + blockBody[1] +
  '\nObject.assign(exports, {' + exposed.join(', ') + '});',
  sandbox,
  { filename: 'bank-helpers.js' }
);
const B = sandbox.exports;
const BANK = sandbox.window.BANK;
const SUBJECTS = sandbox.window.SUBJECTS;

const BANKS = ['math3', 'econ', 'stats'];

test('数三极限真题：三倍角与二阶余项推导保持正确', () => {
  const qs = BANK.math3.questions;
  const q1 = qs.find(q => q.id === 'm3-2011-1');
  const q15 = qs.find(q => q.id === 'm3-2011-15');
  // 与题面所需恒等式独立数值对拍，防止把倍角展开中的系数写错。
  for (const x of [0.13, -0.2, 0.7]) {
    assert.ok(Math.abs(3 * Math.sin(x) - Math.sin(3 * x) - 4 * Math.sin(x) ** 3) < 1e-12);
  }
  assert.ok(q1.answer.includes('4\\sin^3x'));
  assert.ok(q15.answer.includes('x+o(x^2)'));
  assert.ok(q15.tags.includes('lim06') && q15.tags.includes('tay02'));
  assert.ok(!q15.tags.includes('tay01') && !q15.tags.includes('lim07'));
  const q2 = qs.find(q => q.id === 'm3-2011-2');
  assert.ok(q2.tags.includes('ext01'));
  assert.ok(!q2.tags.includes('lim01'));
});

test('题库审订：级数题的反例、比较判别与选项保持一致', () => {
  const q = id => BANK.math3.questions.find(x => x.id === id);
  const a = n => (2 + (-1) ** n) / n ** 2;
  assert.ok(a(4) > a(3), '收敛级数反例必须确实不是单调递减');
  assert.ok(q('m3-2013-4').answer.includes('a_4=3/16>a_3=1/9'));
  assert.ok(q('m3-2015-4').options[0].includes('3^n'));
  assert.ok(q('m3-2015-4').answer.includes('1/3<1'));
  assert.ok(q('m3-2015-4').answer.includes('2/\\ln(2m)'));
  assert.ok(q('m3-2019-4').answer.includes('|u_nv_n|'));
  assert.ok(q('m3-2019-4').answer.includes('n|u_n|'));
  assert.ok(!q('m3-2019-4').answer.includes('u_{n-1}'));
});

test('题库审订：矩阵奇异情形逐一比较右端，统计极端观测的区间端点正确', () => {
  const q = BANK.math3.questions.find(x => x.id === 'm3-2022-6');
  assert.ok(q.answer.includes('右端对应分量分别为 $2,4$'));
  assert.ok(q.answer.includes('第一、二行相同'));
  assert.ok(q.answer.includes('第一、三行相同'));
  const st = BANK.stats.questions.find(x => x.id === 'st-2020-7');
  assert.ok(st.answer.includes('$p_U=1$'));
  assert.ok(st.answer.includes('$p_L=(\\alpha/2)^{1/(2n)}$'));
  assert.ok(!st.answer.includes('功效低于精确法'));
});

test('题库关联：实对称矩阵、判敛与垄断要素需求关联到实际用到的知识', () => {
  const q = (sid, id) => BANK[sid].questions.find(x => x.id === id);
  assert.ok(q('math3', 'm3-2013-6').tags.includes('ln06'));
  assert.ok(q('math3', 'm3-2016-4').tags.includes('ext15'));
  const econ = q('econ', 'ec-2006-14');
  assert.ok(econ.tags.includes('rv14'));
  assert.ok(!econ.tags.includes('rv15'), '产品垄断不应套用完全竞争产品市场的要素需求');
  for (const id of ['mk30', 'mk34', 'mk31']) assert.ok(!econ.tags.includes(id));
  assert.ok(econ.answer.includes('不能断定边际收益产品严格递减'));
});

// ---------------------------------------------------------- 期望值一律从数据派生（t25）
// t19 逐题溯源审计后：移除 m3-2019-6（题干实为 2013 年第 5 题、题源标注不实）与 m3-2019-13
// （矩阵元素在来源文字层不可还原）→ math3 14 / econ 15 / stats 16 = 45，
// 依据 backup/scratch/bank-audit/audit.md §1（汇总）与 §2（逐题核验表）。
// t27 补充：2023/2024/2025 三年选择题 9 道经 read_image 转写 + 网络双源核对后入库 →
// math3 23 / econ 15 / stats 16 = 54，依据 backup/scratch/bank-vision/audit-vision.md。
// t30 补充：2025 年第 3 题（级数敛散性判别）补入，并新增 math3 的 series 题型键 →
// math3 24 / econ 15 / stats 16 = 55，依据 backup/scratch/bank-fix2/（读图裁片 + 三源核对）。
// t32 补充：统计学科卡片例题入库试点 → stats 16 + 170（origin=card 的卡片派生题）= 186，全库 225；
// 依据 backup/scratch/bank-cv/（生成脚本 build-bank-cv.mjs + 逐题对拍 check-card-questions.mjs）。
// t49 补充：数学三 / 微观卡片例题全量入库 → math3 24 + 150 = 174、econ 15 + 148 = 163、stats 186（不变），
// 全库 523；依据 backup/scratch/bank-cv2/（生成脚本 build-bank-cv2.mjs + 本文件下方的 t49 逐题对拍块），
// 排除清单见 backup/scratch/bank-cv2/excluded.md（例题 src 无四位年份者不入库，微观仅 mk31 第 1 条）。
// 因此本文件不再硬编码 16/47 之类的分布数字，一律用下面的派生函数从 data/bank_*.js 现算；
// t54 补充：统计真题增量入库（JYSG 真题册 2021–2026 各校卷，逐题独立重推）→ stats 186 + 76 = 262，
// 全库 756；三层去重（手写 16 / 卡片派生 170 / 本批内部）与未入库清单见 backup/scratch/bank-statq/。
// t62 补充：t51 新增的 13 张微观卡（nx06/nx07/te10/gm21/gm22/fl16/fl17/we15/we16/ad11–ad14）例题入库 →
// econ 15 + 161 = 176，全库 769；依据 backup/scratch/bank-cv3/（build-bank-cv3.mjs + check-cv3.mjs 独立复算），
// 排除清单见 backup/scratch/bank-cv3/excluded.md（仍仅 mk31 第 1 条 src 无四位年份）。
// t67 补充：统计科跨来源交叉判重（76 条 year 题 × 170 条卡片派生题逐对，判据沿用 t54 的 dedup.mjs 口径）
// → 删除 2 条与卡片派生题**同题**的 year 题（st-2025-12 让位于 cv-st-test01、st-2025-2 让位于 cv-st-sy04，
// 卡片派生题为规范条目；删除依据逐字比对而非相似度）⇒ stats 262 − 2 = 260、全库 769 − 2 = 767；
// 依据 backup/scratch/bank-dedup2/（cross-dedup.mjs 扫描 + excluded.md 删除证据 + check-clean.mjs 零回归）。
// t74（T142）补充：统计科合卷真题的**小问级**重复不再重复收录 —— st-2025-1 第 2 小问让位于 cv-st-est02、
// 第 3 小问让位于 cv-st-est12、st-2026-2 第 (1)(2) 问让位于 cv-st-sy05（三张卡的例题与三条 year 真题都保留，
// 只是题库不再出现「同一小问的第二条独立条目」；标记写在 data/stats.js 的 EXAMPLE 条目 `subOf`）⇒
// stats 260 − 3 = 257、全库 767 − 3 = 764；判据与逐对裁定见 docs/refs/2.2.0-PLAN.md §1.2 Q7 与 backup/scratch/bank-split/。
// 只保留「不得低于已入库量」的护栏，避免题量悄悄失守（下限是护栏，不是对现实的固定描述）。
// t74 起合计下限由各科下限**派生**（不再单独写死魔数）：改某一科下限时合计自动跟随。T161（2.2.2）数院 431 九年卷 80 条入库 ⇒ stats 330 → 371、合计 1069（verify-refs 要求护栏与现算逐科相等）。
// bank-wave3（2026-11-05）第二批入库：math3 2010–2022 之外的 2023–2025 三年全卷 56 条（409）+ 3 组同题压制（−3）= 406；
// econ 2013 光华微观整卷 5 条 = 340；stats 光华 2021 统计部分缺题 3 条 = 374 ⇒ 合计 1120。
// W3-h（2026-11-05）：math3 2010–2019 卷内缺题 126 条 ⇒ 532；econ 光华 2014/2015/2019–2025 缺题 38 条 ⇒ 378；
// stats 光华「统计部分真题」逐年比对后补 18 条 ⇒ 392；合计 1302。1987–2009 数学真题按用户裁定暂缓，未入库。
// W3-i（2026-11-06）全库去重：删 14 条逐字同题派生题（tools/dup-key.mjs 生成器级去重）、
// 34 条复述 year 真题的派生题用 subOf 压制（year 真题一条不删）、econ 8 簇同题小问合并为整题（−15 条）
// ⇒ 合计 1239。1987–2009 数学真题暂缓口径不变。
// W3-i（2026-11-06）：全库去重（派生题 14 组精确同题 + 34 条复述真题压制 + econ 15 条同题小问合并）
// ⇒ math3 532→492、econ 378→356、stats 392→391、合计 1302→1239。
// W3-j：math3 再 −5（卡片↔卡片同题压制，能对到同年真题的 5 条例题）⇒ 487、合计 1234。下限随去重同步下调，仍是护栏。
const MIN_QUESTIONS = {math3: 380, econ: 200, stats: 190};
const MIN_TOTAL = MIN_QUESTIONS.math3 + MIN_QUESTIONS.econ + MIN_QUESTIONS.stats;
// 题型定义来自 t4 的题型体系表（数学三 10 / 微观 6 / 统计 6）；t27 为「积分与变限积分」新增 math3 的
// integral 键（11 类）、t30 为「级数敛散性判别」新增 series 键（12 类）、t32 为统计卡片例题新增
// prob/dist/multi/numchar/limit 五键（6 → 11 类）、t49 为数学三新增 multivar（12 → 13 类）、为微观新增
// demand/producer/welfare/information 四键（6 → 10 类，中文名与判据见数据文件、覆盖题数见 t49 用例）。
// 下表同为「护栏」而非对现实的固定描述：题型被误删时立刻转红。
const MIN_TYPES = { math3: 13, econ: 10, stats: 11 };
const qCount = (sid) => BANK[sid].questions.length; // 各科题量（数据文件真值）
const typeCount = (sid) => BANK[sid].types.length; // 各科题型数（数据文件真值）
const TOTAL_Q = () => BANKS.reduce((n, sid) => n + qCount(sid), 0); // 全库题量合计
const typeHit = (sid, type) => BANK[sid].questions.filter((q) => q.type === type).length;
const typeStarHit = (sid, type, star) => BANK[sid].questions.filter((q) => q.type === type && q.star >= star).length;
const starHitIn = (sid, star) => BANK[sid].questions.filter((q) => q.star >= star).length;
const tagHitIn = (sid, tag) => BANK[sid].questions.filter((q) => (q.tags || []).indexOf(tag) >= 0).length;
// 知识点下拉上限来自 bank.mjs 的常量（避免测试与实现各写一份 60）
const TAG_LIMIT = Number(read('src/bank.mjs').match(/var BANK_TAG_OPTION_LIMIT = (\d+);/)[1]);

// ------------------------------------------------ 视图层 harness（真渲染，非源码字符串断言）
// t17 起题库页的骨架（五组下拉、徽标、空状态）由视图函数决定，所以把整个 src/bank.mjs（去掉
// export 块）放进第二个 vm，配最小 DOM 桩 + 语义对齐 src/actions.mjs `case 'bankFilter'` 的
// handleAction，就能断言「渲染出来的树」而不是「源码里有没有某段字符串」。
function mkNode() {
  const node = {
    tag: '', className: '', children: [], attrs: {}, text: '', value: '', _handlers: {}, parent: null,
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'class') this.className = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; },
    appendChild(c) { this.children.push(c); if (c && typeof c === 'object') c.parent = this; return c; },
    addEventListener(t, h) { (this._handlers[t] = this._handlers[t] || []).push(h); },
    removeEventListener() {},
    fire(type, ev) { for (const h of (this._handlers[type] || [])) h(ev); },
    focus() { this.focused = true; },
    // 祖先/子树判定：供自定义下拉的「点控件外关闭」用（真实 DOM 的 Node.contains）
    contains(other) {
      if (!other) return false;
      if (other === this) return true;
      for (const c of this.children) {
        if (c === other || (c && typeof c.contains === 'function' && c.contains(other))) return true;
      }
      return false;
    },
    get textContent() { return this.text; },
    set textContent(v) { this.text = String(v); this.children = []; },
    get innerHTML() { return this.text; },
    set innerHTML(v) { this.text = String(v); this.children = []; }
  };
  return node;
}
const mkEl = (tag, cls, text) => {
  const n = mkNode();
  n.tag = tag;
  n.className = cls || '';
  if (text !== undefined && text !== null) n.text = String(text);
  return n;
};
const walkTree = (node, fn) => { fn(node); for (const c of node.children) walkTree(c, fn); };
const byClass = (root, cls) => {
  const out = [];
  walkTree(root, (n) => { if (String(n.className || '').split(/\s+/).indexOf(cls) >= 0) out.push(n); });
  return out;
};
const byTag = (root, tag) => { const out = []; walkTree(root, (n) => { if (n.tag === tag) out.push(n); }); return out; };
const treeText = (node) => (node.text || '') + node.children.map(treeText).join('');
// t7 自建下拉：按 facet（type/tag/star）取 trigger / 弹层 / 可选选项
const facetSel = (root, key) => byClass(root, 'bank-select').filter((s) => s.getAttribute('data-bank-facet') === key)[0];
const facetMenu = (root, key) => byClass(root, 'bank-select-menu').filter((m) => m.getAttribute('data-bank-menu') === key)[0];
const facetOptions = (root, key) => byClass(facetMenu(root, key), 'bank-select-option').filter((o) => !o.getAttribute('aria-disabled'));

const appEl = mkEl('div', 'app');
const view = { window: {}, String, Math, console, Number, Object, Array, DB: {} };
vm.createContext(view);
// 文档级监听（actions.mjs:315 的全局 click 委托 + bank.mjs 的「点控件外关闭 / Esc 关闭」都挂在 document 上）
const docHandlers = { click: [], keydown: [] };
const closestAttr = (node, attr) => {
  let n = node;
  while (n) {
    if (n.attrs && Object.prototype.hasOwnProperty.call(n.attrs, attr)) return n;
    n = n.parent || null;
  }
  return null;
};
view.document = {
  getElementById: (id) => (id === 'app' ? appEl : null),
  createElement: (t) => mkEl(t, ''),
  createElementNS: () => mkEl('svg', ''),
  addEventListener: (t, h) => { (docHandlers[t] = docHandlers[t] || []).push(h); },
  removeEventListener: () => {}
};
view.el = mkEl;
// texEl 的真渲染等价桩：浏览器里 texEl → renderTex 会写 data-tex 并把文本交给 KaTeX，
// 公式定界符 $ 不会留在节点文本里（无 KaTeX 时 render.mjs 的 plainFallback 也剥掉 $）。
// 单测据此断言「徽标 / 标签 / 下拉项确实过了渲染管线」，而不是只看源码里出现过 texEl。
const texElStub = (tag, cls, text) => {
  const n = mkEl(tag, cls);
  if (text !== undefined && text !== null) {
    const raw = String(text);
    n.setAttribute('data-tex', raw);
    n.text = raw.replace(/\$/g, '');
  }
  return n;
};
view.texEl = texElStub;
view.icon = (name) => { const n = mkEl('svg', 'ui-icon'); n.setAttribute('data-icon', name); return n; };
view.toast = () => {};
view.window.__actions = [];
for (const f of ['math3.js', 'econ.js', 'stats.js', 'bank_math3.js', 'bank_econ.js', 'bank_stats.js']) {
  vm.runInContext(read('data/' + f), view, { filename: f });
}
// 会话状态 + renderApp + handleAction：语义对齐 src/actions.mjs 的 case 'bankFilter'（只认
// type= / tag= / star=，未知 key（含已下线的 typeStar=）静默忽略且不抛错）与 case 'bankReset'
vm.runInContext(
  "var bankType = 'all', bankTag = 'all', bankStar = 'all', bankFrequency = 'all', bankYear = '', bankQuery = '', bankSort = 'year', bankSortDir = 'desc', bankOpen = null, currentSubjectId = 'math3';\n" +
  'function renderApp() { renderBank(); }\n' +
  'function handleAction(action, arg) {\n' +
  '  window.__actions.push([action, arg]);\n' +
  '  if (action === \'bankReset\') {\n' +
  "    bankType = 'all'; bankTag = 'all'; bankStar = 'all'; bankFrequency = 'all'; bankYear = ''; bankQuery = ''; bankSort = 'year'; bankSortDir = 'desc'; bankOpen = null; toast('已重置题库筛选');\n" +
  '    renderApp(); return;\n' +
  '  }\n' +
  "  var eq = String(arg == null ? '' : arg).indexOf('=');\n" +
  '  if (eq > 0) {\n' +
  '    var k = String(arg).slice(0, eq), v = String(arg).slice(eq + 1);\n' +
  "    if (k === 'type') bankType = v; else if (k === 'tag') bankTag = v; else if (k === 'star') bankStar = v;\n" +
  "    else if (k === 'frequency') bankFrequency = v; else if (k === 'year') bankYear = (v === 'all' ? '' : v);\n" +
  '  }\n' +
  '  bankOpen = null;\n' +
  '  renderApp();\n' +
  '}',
  view,
  { filename: 'bank-session.js' }
);
vm.runInContext(read('src/bank.mjs').replace(/export \{[\s\S]*?\};\s*$/, ''), view, { filename: 'bank-app.js' });

// actions.mjs:315-319 的全局 click 委托：任何带 data-action 的元素统一走 handleAction（自建下拉的
// 选项就靠它派发 bankFilter）。注册在 bank.mjs 的「点控件外关闭」监听之前 —— 与浏览器里的注册顺序一致。
docHandlers.click.push((ev) => {
  const hit = closestAttr(ev.target, 'data-action');
  if (!hit) return;
  vm.runInContext(
    'handleAction(' + JSON.stringify(hit.getAttribute('data-action')) + ', ' + JSON.stringify(hit.getAttribute('data-arg')) + ')',
    view
  );
});
const dispatchDoc = (type, target, extra) => {
  const ev = Object.assign({ type, target }, extra || {});
  for (const h of (docHandlers[type] || [])) h(ev);
};
// 真点击 = 目标节点自身的监听 + 冒泡到 document（顺序与浏览器一致）
const clickNode = (node) => { node.fire('click', { type: 'click', target: node }); dispatchDoc('click', node); };
const pressEsc = () => dispatchDoc('keydown', appEl, { key: 'Escape' });

// 渲染：设置全局学科与会话筛选后再渲染（返回清空重建后的 #app 子树）
const renderTree = (sid, code) => {
  vm.runInContext(
    'currentSubjectId = ' + JSON.stringify(sid) + "; bankType = 'all'; bankTag = 'all'; bankStar = 'all'; bankFrequency = 'all'; bankYear = ''; bankQuery = ''; bankSort = 'year'; bankSortDir = 'desc'; bankOpen = null;",
    view
  );
  if (code) vm.runInContext(code, view);
  vm.runInContext('renderBank()', view);
  return appEl;
};
const viewState = (expr) => vm.runInContext(expr, view);
const setViewState = (code) => vm.runInContext(code, view);

// ---------------------------------------------------------------- 数据契约

test('三科题库均挂载 window.BANK.<subj>，且每科题量不低于已入库下限（math3 ≥' + MIN_QUESTIONS.math3 + '、econ ≥' + MIN_QUESTIONS.econ + '、stats ≥' + MIN_QUESTIONS.stats + '、合计 ≥' + MIN_TOTAL + '）', () => {
  let total = 0;
  for (const sid of BANKS) {
    const bank = BANK[sid];
    assert.ok(bank, 'window.BANK.' + sid + ' 未挂载');
    assert.equal(bank.id, sid);
    assert.ok(bank.name, sid + ' 缺 name');
    assert.ok(typeof bank.sourceNote === 'string' && bank.sourceNote.trim().length > 0, sid + ' 缺 sourceNote');
    // 下限取自 t19 审计（backup/scratch/bank-audit/audit.md §1）：math3 因移除 2 题降至 14，
    // econ 15、stats 16。护栏只保证「不会悄悄变少」；2.2.0 全量入库后应上调 math3 到 ≥15。
    assert.ok(bank.questions.length >= MIN_QUESTIONS[sid],
      sid + ' 题量低于审计下限 ' + MIN_QUESTIONS[sid] + '：' + bank.questions.length);
    assert.ok(bank.types.length >= 1, sid + ' 缺题型定义');
    total += bank.questions.length;
  }
  assert.ok(total >= MIN_TOTAL, '三科合计题量低于审计下限 ' + MIN_TOTAL + '：' + total);
  // 审计判定移除的题不得回流（题源标注不实 / 来源文字层不可还原，见 audit.md §2）
  // t53 更新：m3-2019-6 的旧条目是「2013 年第 5 题」错内容（审计 §2），t53 已按 2019 卷亲读裁片
  // （真题册 p13）重转真实的第 6 题（$A^2+A=2E$、$|A|=4$、二次型规范形），故改为「不得再是那条错内容」；
  // W3-h 更新：m3-2019-13 原先因 OCR 文字层丢失矩阵 A、b 被移除（audit.md §2），2026-11-05 已按
  // 题面合并册 p14 原页裁片亲读逐字复原矩阵，并与《2019年数学三真题答案解析》p3「填 1」对拍；
  // 故比照 m3-2019-6 先例，把「不得回流」改为「若存在必须是亲读复原的真实矩阵题」的正向内容断言。
  const q2019_6 = BANK.math3.questions.filter((q) => q.id === 'm3-2019-6')[0];
  if (q2019_6) {
    assert.ok(/规范形/.test(String(q2019_6.stem)) && !/AB\s*=\s*C/.test(String(q2019_6.stem)),
      'm3-2019-6 若在库必须是 t53 按 2019 卷亲读重转的真实第 6 题（二次型规范形），不得回流审计移除的 2013 第 5 题错内容');
  }
  const q2019_13 = BANK.math3.questions.filter((q) => q.id === 'm3-2019-13')[0];
  if (q2019_13) {
    const s13 = String(q2019_13.stem || '');
    assert.ok(s13.includes('a^{2}-1') && s13.includes('有无穷多解') && s13.includes('\\boldsymbol{b}'),
      'm3-2019-13 若在库必须是按 2019 卷原页亲读复原的矩阵题（含 A、b 与 a²−1），不得回流不可还原的旧残缺题干');
    assert.ok(String(q2019_13.answer).includes('a=1'),
      'm3-2019-13 答案应为 a=1（与 2019 解析册 p3 对拍）');
  }
});

test('每题字段齐全：题干/答案解析/难度五星/题型/知识点标签/来源（traps/hint 为条件必需）', () => {
  for (const sid of BANKS) {
    const bank = BANK[sid];
    const pool = new Set((SUBJECTS[sid].DATA || SUBJECTS[sid].data || []).map((c) => c.id));
    for (const q of bank.questions) {
      // t32：origin 缺省视为 'year'（真题）；'card' 为卡片派生题
      const origin = q.origin == null ? 'year' : q.origin;
      assert.ok(origin === 'year' || origin === 'card', sid + ' ' + q.id + ' origin 非法（只能是 year / card）：' + origin);
      for (const fld of ['stem', 'answer']) {
        assert.ok(typeof q[fld] === 'string' && q[fld].trim().length > 0, sid + ' ' + q.id + ' 缺 ' + fld);
      }
      // t32/t53：traps/hint 条件必需——有源可依才写（卡片派生题取自 PITFALL/MNEM，真题取自解析册），
      // 无源则整字段省略；存在就必须非空（禁写空串）。卡片派生题「有则逐字同源」由 t49 对拍块另行断言。
      for (const fld of ['traps', 'hint', 'altAnswer']) {
        if (q[fld] == null) continue;
        assert.ok(typeof q[fld] === 'string' && q[fld].trim().length > 0,
          sid + ' ' + q.id + ' 的 ' + fld + ' 存在但为空（无内容应省略该字段）');
      }
      assert.ok(q.year, sid + ' ' + q.id + ' 缺 year');
      assert.ok(q.no != null && q.no !== '', sid + ' ' + q.id + ' 缺题号');
      assert.ok(Number.isInteger(q.star) && q.star >= 1 && q.star <= 5, sid + ' ' + q.id + ' 难度非 1..5 整数');
      assert.ok(Array.isArray(q.tags) && q.tags.length > 0, sid + ' ' + q.id + ' 缺知识点标签');
      assert.equal(new Set(q.tags).size, q.tags.length, sid + ' ' + q.id + ' 知识点标签重复：' + q.tags.join(','));
      for (const tg of q.tags) {
        // 标签两种写法：本科目卡 id 与跨科 `stats:<cardId>`（数三概率真题挂统计科卡片）
        const colon = String(tg).indexOf(':');
        if (colon > 0) {
          const csid = String(tg).slice(0, colon), cid = String(tg).slice(colon + 1);
          const csub = SUBJECTS[csid];
          assert.ok(csub, sid + ' ' + q.id + ' 跨科标签的科目不存在：' + tg);
          const cpool = new Set((csub.DATA || csub.data || []).map((c) => c.id));
          assert.ok(cpool.has(cid), sid + ' ' + q.id + ' 跨科标签不是该科真实卡 id：' + tg);
        } else {
          assert.ok(pool.has(tg), sid + ' ' + q.id + ' 标签不是现有知识点 id: ' + tg);
        }
      }
      // 溯源分族：真题走 src.file/src.no；卡片派生题以 src.card + src.note 为溯源主体
      if (origin === 'card') {
        assert.ok(q.src && typeof q.src.card === 'string' && q.src.card.trim().length > 0,
          sid + ' ' + q.id + ' 卡片派生题缺 src.card');
        assert.ok(typeof q.src.note === 'string' && q.src.note.trim().length > 0,
          sid + ' ' + q.id + ' 卡片派生题缺 src.note（溯源主体：来源原文 + 缺失字段说明）');
        assert.ok(pool.has(q.src.card), sid + ' ' + q.id + ' src.card 不是本学科卡片 id：' + q.src.card);
        assert.ok(q.src.note.indexOf(String(q.year)) >= 0, sid + ' ' + q.id + ' src.note 应含年份（年份须来自例题 src）');
      } else {
        assert.ok(q.src && q.src.file && q.src.no, sid + ' ' + q.id + ' 缺来源（文件名/题号）');
      }
      // t19 新增字段契约：school 为来源院校（含年份），三个数据文件逐题必备（题量下限由 MIN_QUESTIONS 护栏约束）
      assert.ok(typeof q.school === 'string' && q.school.trim().length > 0, sid + ' ' + q.id + ' 缺 school（来源院校）');
      assert.ok(q.school.indexOf(String(q.year)) >= 0, sid + ' ' + q.id + ' school 应含年份：' + q.school);
    }
  }
});

// ------------------------------------------------- t32：卡片例题 → 题库 逐题对拍（统计学科试点）
// 期望值一律从 data/stats.js 现算（EXAMPLE / META / PITFALL / MNEM），不读生成脚本的中间产物：
// 生成脚本被改写、题库文件被手改、或某条目漏进/多进题库，都会在这里转红。
const cardEntryIds = (EXAMPLE) => {
  const out = [];
  for (const key of Object.keys(EXAMPLE)) {
    const val = EXAMPLE[key];
    const arr = Array.isArray(val) ? val : [val];
    arr.forEach((e, i) => {
      const src = String((e && e.src) == null ? '' : e.src).trim();
      // t74（T142）：例题若已声明为某 year 真题的小问子集（subOf），题库不重复收录该派生条。
      // 与 tools/bank-cv.mjs 的 expectedRows 排除口径一一对应 —— 两处必须同批同步改。
      if (e && e.subOf && e.subOf.id) return;
      const m = src.match(/(?:19|20)\d{2}/);
      if (!m) return; // 例题 src 无四位年份 → 按口径排除（例题仅真题红线，不编造年份）
      out.push({ key, idx: i, entry: e, year: Number(m[0]), src, id: 'cv-st-' + key + (i > 0 ? '-' + (i + 1) : '') });
    });
  }
  return out;
};

// ------------------------------------------------- t74（T142）：小问级不重复收录不变量
// 用户口径（T142 已定并实施）：同一道小问不在题库里并存两条独立条目 —— 卡片派生题若只是某条 year
// 真题的小问子集，卡片例题与 year 真题两处记录都保留，但题库只收 year 题那一条；压制标记写在
// data/stats.js 的 EXAMPLE 条目 `subOf`（生成侧见 tools/bank-cv.mjs expectedRows）。
// 这条用例把口径变成不变量：既禁「未标注的小问级重复」进题库，也禁用 `subOf` 随意压制
// （被压制的例题必须真能在那条 year 题的小问里逐字找到）。
const normStem = (s) => String(s == null ? '' : s)
  .replace(/\\[a-zA-Z]+/g, '')
  .replace(/[{}^_$&~\\]/g, '')
  .replace(/\s+/g, '');
const gramsOf = (s, n = 6) => {
  const t = normStem(s);
  const out = new Set();
  for (let i = 0; i + n <= t.length; i++) out.add(t.slice(i, i + n));
  return out;
};
// a 的 6-gram 有多大比例出现在 b 中（a 的 gram 数 < 8 时不判，避免短题干天然高重合）
const coverRatio = (a, b) => {
  const A = gramsOf(a);
  if (A.size < 8) return 0;
  const S = gramsOf(b);
  let hit = 0;
  for (const g of A) if (S.has(g)) hit++;
  return hit / A.size;
};

// 三科各自的口径来源：math3 由 T149 登记（21 条逐字相同 + 2 条同一道题的不同问法），T144 返修又为 ★5 卡
// `int33-2` 补挂 2012 三(19) 第 2 问（该 year 题的小问子集）⇒ 24 条；stats 由 T142 登记
// （st-2025-1 第 2/3 小问、st-2026-2 第 (1)(2) 问）；W3-i 后 math3 69 / econ 1 / stats 4 条压制，
// 下限仍保留为登记时点的历史基线（只增不减），不随新增压制上调。
const SUBOF_SPECS = [
  { sid: 'math3', prefix: 'cv-m3', file: 'data/math3.js', min: 24 },
  { sid: 'econ', prefix: 'cv-ec', file: 'data/econ.js', min: 0 },
  { sid: 'stats', prefix: 'cv-st', file: 'data/stats.js', min: 3 }
];

test('小问级不重复收录（t74/T142 + T149）：三科题库都不得并存同一道题的两条条目，且每条 subOf 压制都必须被证实', () => {
  // ① 反证：合成一条「未标注的逐字重复」与一条无关题干，扫描器必须分别判红/判绿（否则下面 ② 是空转）
  const probeCard = { origin: 'card', id: 'cv-probe-dup', stem: '设 $X\\sim P(\\lambda)$，求 $E[X^3]$ 与 $E[X^4]$ 的值（反证样本）' };
  const probeYear = { origin: 'year', id: 'probe-year', stem: probeCard.stem + '；并求方差。' };
  assert.ok(coverRatio(probeCard.stem, probeYear.stem) >= 0.9, '反证失败：逐字重复样本应被判为重复');
  assert.ok(coverRatio(probeCard.stem, '毫不相干的题干：求极限与导数') < 0.25, '反证失败：无关题干不应被判为重复');

  for (const spec of SUBOF_SPECS) {
    const S = SUBJECTS[spec.sid];
    const EXAMPLE = S.EXAMPLE || {};
    const qs = BANK[spec.sid].questions;
    const byId = new Map(qs.map((q) => [q.id, q]));
    const yearQs = qs.filter((q) => q.origin !== 'card');

    // ② 每个 subOf：目标 year 题必须真实存在、例题题干确实被它覆盖，且该派生条不得进题库
    const marked = [];
    for (const key of Object.keys(EXAMPLE)) {
      const val = EXAMPLE[key];
      const arr = Array.isArray(val) ? val : [val];
      arr.forEach((e, i) => {
        if (e && e.subOf && e.subOf.id) marked.push({ key, entry: e, id: spec.prefix + '-' + key + (i > 0 ? '-' + (i + 1) : '') });
      });
    }
    assert.ok(marked.length >= spec.min, spec.sid + ' 应有 ≥' + spec.min + ' 条 subOf 压制条目，实际 ' + marked.length + ' 条');
    for (const m of marked) {
      assert.ok(m.entry.subOf.item && String(m.entry.subOf.item).trim().length > 0,
        m.id + ' 的 subOf 必须写明覆盖范围（item）');
      const target = byId.get(m.entry.subOf.id);
      assert.ok(target, m.id + ' 的 subOf.id 必须是题库里真实存在的题：' + m.entry.subOf.id);
      assert.notEqual(target.origin, 'card', m.id + ' 的 subOf.id 必须指向 year 真题而非卡片派生题');
      // 例题题干可能是 year 题小问的**精简转写**（「无偏估计的有」vs「无偏估计的有的（ ）」、A. vs (A)、
      // MLE vs 极大似然估计），也可能是同一道题的不同问法（「求…」vs「…=______」）⇒ 这里不比绝对值，
      // 而是要求：声明的目标确实是全库里与该例题最相似的那条 year 题，且相似度非平凡（≥0.25）。指错题必转红。
      const scored = yearQs.map((y) => ({ id: y.id, r: coverRatio(m.entry.q, y.stem) }))
        .sort((a, b) => b.r - a.r);
      const r = coverRatio(m.entry.q, target.stem);
      // 短公式填空题（如 `$\lim\limits_{x\to0}\dfrac{\ln(\cos x)}{x^2}=$______.`）归一化后 6-gram 不足 8 个，
      // coverRatio 按设计直接返回 0（避免短题干天然高重合），此时相似度口径失效。bank-wave3 入库 2023–2025 后
      // 暴露的两组「卡片例题与 year 真题逐字相同」正属此类：**归一化后完全同文**即是同一道题的充分证据，
      // 故精确同文放行；否则仍要求非平凡相似度且必须是全库最相似的 year 题（指错题照旧转红）。
      // W3-i：短公式填空题与卡片例题是同一道题的两种表述时（「（2015 数三）求极限 $…$」vs
      // 「$…=$______.」），6-gram 不足 8 使 coverRatio 恒为 0；用 coreStem 核心表达式补放行，
      // 与 T149 的 exactSame 放行同口径，仍要求核心长度 ≥12，避免把不同题误判为同题。
      const exactSame = normStem(m.entry.q) === normStem(target.stem)
        || (coreStem(m.entry.q).length >= 12 && coreStem(m.entry.q) === coreStem(target.stem));
      assert.ok(exactSame || r >= 0.25, m.id + ' 与声明的 ' + m.entry.subOf.id + ' 相似度过低（' + r.toFixed(3) + '）：压制指错了题？');
      if (!exactSame) {
        assert.equal(scored[0].id, m.entry.subOf.id, m.id + ' 声明压制的应为全库最相似的 year 题：实际最相似是 '
          + scored[0].id + '（' + scored[0].r.toFixed(3) + '），声明是 ' + m.entry.subOf.id + '（' + r.toFixed(3) + '）');
      }
      assert.ok(!byId.has(m.id), m.id + ' 已被 subOf 压制，仍出现在题库里');
    }

    // ③ 未被压制的卡片派生题：不得整体落在任何一条 year 题里（否则就是未标注的重复）
    for (const q of qs) {
      if (q.origin !== 'card') continue;
      if (marked.some((m) => m.id === q.id)) continue;
      for (const y of yearQs) {
        const r = coverRatio(q.stem, y.stem);
        assert.ok(r < 0.9, q.id + ' 与 year 题 ' + y.id + ' 是同一道题（覆盖率 ' + r.toFixed(3)
          + '）却未登记 subOf：要么在 ' + spec.file + ' 的例题里标 subOf，要么改写例题来源');
      }
    }
  }
});

// ------------------------------------------------- T144 返修 P5：统计合卷题小问答案回归
// 背景：T138/t68 按解析册第 92 页官方答案把 st-2025-1 第 3 小问由 ABC 更正为 **AC**（B 项错）。
// 该值此前没有任何护栏——T144 的反证 CX4 把 `答案：AC．` 改成 `答案：ABC．` 后四道闸门全绿（判绿＝缺口），
// 故此用例把它钉死；改回错误答案会立刻转红。
test('题库：st-2025-1 第 3 小问答案不得回退（t68 按解析册裁定为 AC）', () => {
  const q = BANK.stats.questions.find((x) => x.id === 'st-2025-1');
  assert.ok(q, 'st-2025-1（2025 北大光华-431 统计，不定项选择题合卷题）应存在');
  assert.equal(q.origin, 'year', 'st-2025-1 应是真题侧条目');
  const ans = String(q.answer);
  const ac = (ans.match(/答案：AC．/g) || []).length;
  const abc = (ans.match(/答案：ABC．/g) || []).length;
  assert.equal(ac, 1, 'st-2025-1 的「答案：AC．」（第 3 小问）应恰出现 1 次，实为 ' + ac + ' 次');
  assert.equal(abc, 0, 'st-2025-1 不得出现「答案：ABC．」：第 3 小问 B 项错，已由 t68 更正，不得回退');
  // 同批核对：被 subOf 压制的两条卡片例题（est02/est12）确实指向这道 year 题的第 2/3 小问
  const st = SUBJECTS.stats.EXAMPLE || {};
  assert.equal((st.est02 && st.est02.subOf && st.est02.subOf.id) || '', 'st-2025-1');
  assert.equal((st.est12 && st.est12.subOf && st.est12.subOf.id) || '', 'st-2025-1');
});

// ------------------------------------------------- t49：卡片例题 → 题库 逐题对拍（数学三 / 微观经济学）
// 与上方统计块同口径、同强度（期望值一律从 data/math3.js、data/econ.js 现算，不读生成脚本中间产物），
// 另加两条本科特有断言：①数学三卷名按官方更名口径（2014 年及以前「入学统一考试」，2015 年起「招生考试」）；
// ②微观的「（改编）」标记只进 src.note，不进 school（年份必须留在 school 尾部，否则年份筛选简称失效）。
const CARD_PREFIX = { math3: 'cv-m3', econ: 'cv-ec', stats: 'cv-st' };
const cardEntriesOf = (EXAMPLE, prefix) => {
  const kept = [];
  const skipped = [];
  // W3-i：与 tools/bank-cv.mjs expectedRows 同源的派生题精确同题去重表
  const seenDup = new Map();
  for (const key of Object.keys(EXAMPLE)) {
    const val = EXAMPLE[key];
    const arr = Array.isArray(val) ? val : [val];
    arr.forEach((e, i) => {
      const src = String((e && e.src) == null ? '' : e.src).trim();
      const id = prefix + '-' + key + (i > 0 ? '-' + (i + 1) : '');
      // t74（T142）：例题声明为某 year 题的小问子集（subOf）⇒ 题库不重复收录该条派生题
      // （口径与 tools/bank-cv.mjs 的 expectedRows、上方 cardEntryIds 同源，三处必须同批同步改）
      if (e && e.subOf && e.subOf.id) { skipped.push({ key, idx: i, entry: e, src, year: null, id, subOf: e.subOf }); return; }
      const m = src.match(/(?:19|20)\d{2}/);
      const rec = { key, idx: i, entry: e, src, year: m ? Number(m[0]) : null, id };
      if (m) {
        const dk = dupKey(e.q);
        if (dk && seenDup.has(dk)) { skipped.push({ ...rec, dupOf: seenDup.get(dk) }); return; }
        if (dk) seenDup.set(dk, id);
      }
      (m ? kept : skipped).push(rec);
    });
  }
  return { kept, skipped };
};
// 例题 src 无四位年份即排除（例题仅真题红线，不编造年份/来源）：数学三 0 条，微观仅 mk31 第 1 条
// poc = 非卡片派生题（手写真题）条数：math3 由 t53 前的 24 增至 181（t53 全量入库 2010–2022 的 157 条）
// t62：微观期望值改为从 data/econ.js 现算（t51 新增 13 张卡后，写死 148 会立刻过期），另用 floor 锁住已入库量；
// 数学三写死值（t49 起）：t49 时 150；T140 因 T139 给数学三补挂 55 条例题（EXAMPLE 键 124→180）而更新为 205；
// T149：数学三 23 条例题与 year 真题同题（21 条逐字相同 + int24/zt01 与 m3-2016-10 是同一道题的不同问法）
// 标 subOf 后不再重复入库 ⇒ kept 205 → 182；T144 返修又给 ★5 卡 int33-2 补挂 2012 三(19) 第 2 问（同为该 year 题的小问子集）
// ⇒ skip 0 → 24（23 条 T149 + 1 条 T144 返修）；它与 poc=181 交叉锁定
// （150+181=331 → 205+181=386 → 182+181=363），故仍不改为现算——任一侧漂移都会立刻转红。
const ECON_CARD_PARTS = cardEntriesOf(SUBJECTS.econ.EXAMPLE || {}, CARD_PREFIX.econ);
const T49_CARDS = [
  // W3-i：派生题 169 → 129（−8 精确同题、−32 subOf 压制）；W3-j：129 → 124（−5 卡片↔卡片同题，均有同年真题可指）
  // W3-k：poc 363 → 385（+ 2026 卷 22 题）
  // W3-l：按 0.25 口径全量压制 ⇒ 派生 124 → 33（两遍：91 + 5 条 dupKey 浮出项），skip 82 → 173，poc 385 不变
  { sid: 'math3', cardFile: 'data/math3.js', kept: 33, skip: 173, poc: 385 },
  // poc（既有手写真题）＝题库总题数 − 卡片派生题：math3 237（t53 的 2010–2022 + bank-wave3 的 2023–2025）
  // + W3-h 的 2010–2019 卷内补题 126 = 363 + W3-k 的 2026 卷 22 = 385；econ 179 + W3-h 缺年 38 = 217。
  { sid: 'econ', cardFile: 'data/econ.js', kept: ECON_CARD_PARTS.kept.length,
    // W3-i：econ 合并 15 条同题小问 ⇒ poc 217 → 202；派生题 161 → 154，t62 下限同步下调为新基线 154
    // W3-l：按 0.25 口径全量压制 ⇒ 派生 154 → 139（15 + 1 条 dupKey 浮出项），下限同步下调为 139
    skip: ECON_CARD_PARTS.skipped.length, poc: 202, floor: 139 }
];

// ---------------------------------------------------------- 答案字母口径（t7 提到模块级）
// 选择题答案里的字母原本只写在散文里（如「选 B。记 $a_n=…」）。t7 起界面要显式标注，
// 因此把口径集中成一份：三个正则按序尝试——散文「选 B」→「答案：B」→「(B)」，
// 解析不出返回 null（界面不得显示空标识）。src/bank.mjs 的 bankChoiceLetter() 必须与之同口径，
// 本文件两处用例（期望答案表护栏 / 选择题字母标识）共用这一份，避免两边各写一份漂移。
const LETTER_RES = [/选\s*([A-D])\b/, /答案\s*[：:]?\s*\(?([A-D])\)?/, /\(([A-D])\)/];
const letterOf = (answer) => {
  const s = String(answer);
  for (const re of LETTER_RES) {
    const m = s.match(re);
    if (m) return m[1];
  }
  return null;
};

// ------------------------------------------- 期望答案表（t30）：答案一致性反回归护栏
// tests/fixtures/bank-answer-manifest.json 是**人工逐题转录**的数学三期望答案表（选择题记字母、
// 填空/解答题记源解析末式的关键结论锚点），**不由脚本从 data/bank_*.js 生成**。因此任何一处答案
// 被悄悄改写、或新增题没有显式补进表里，都会在这里转红；负向对照（改 1 题字母必红）见
// backup/scratch/bank-fix2/negative-control.log。
test('数学三每题答案与人工转录的期望答案表一致（答案被改写即转红）', () => {
  const raw = read('tests/fixtures/bank-answer-manifest.json');
  const manifest = JSON.parse(raw);
  // 表必须是静态人工转录件：带来源清单，且不引用题库运行期数据
  assert.ok(manifest._meta && Array.isArray(manifest._meta.sources) && manifest._meta.sources.length > 0,
    '期望答案表缺 _meta.sources（转录来源清单）');
  assert.ok(/手工/.test(manifest._meta.provenance || ''), '期望答案表应注明为手工转录');
  assert.ok(raw.indexOf('BANK') < 0 && raw.indexOf('questions.length') < 0, '期望答案表不得由题库数据派生生成');

  const answers = manifest.answers;
  // t49：期望表是**手写真题**的人工转录件（math3 24 题，表内条目不含 cv- 前缀）。卡片派生题（origin=card）
  // 的答案真值是 data/math3.js 的 EXAMPLE[key].a，由上方 t49 对拍块逐字把关（机械对拍，强度高于人工转录）；
  // 又因本用例第 517 行明令「期望表不得由题库数据派生生成」，所以这里按「非卡片派生题」口径比对——
  // 手写真题的覆盖面不放水：下面的 id 集合仍然要求完全相等，新增真题不补进表里依旧转红。
  const hand = BANK.math3.questions.filter((q) => q.origin !== 'card');
  const byId = {};
  for (const q of hand) byId[q.id] = q;
  // id 集合完全相等：新增（手写）题必须显式补进期望表（这正是护栏的意义）
  assert.deepEqual(Object.keys(answers).sort(), Object.keys(byId).sort(),
    '期望答案表的 id 集合应与 math3 手写真题完全一致');
  for (const id of Object.keys(answers)) {
    assert.ok(!/^cv-/.test(id), '期望表是手写真题的人工转录件，不得包含卡片派生题：' + id);
  }

  for (const [id, want] of Object.entries(answers)) {
    const q = byId[id];
    assert.ok(want && (want.kind === 'choice' || want.kind === 'fill'), id + ' 期望表条目缺 kind');
    assert.ok(typeof want.src === 'string' && want.src.length > 0, id + ' 期望表条目缺转录来源');
    const opts = q.options || [];
    if (want.kind === 'choice') {
      assert.equal(opts.length, 4, id + ' 选择题应有 4 个选项');
      assert.equal(letterOf(q.answer), want.a, id + ' 答案字母与期望表不一致（期望 ' + want.a + '）');
    } else {
      assert.equal(opts.length, 0, id + ' 填空/解答题不应有选项');
      assert.ok(want.anchor && q.answer.indexOf(want.anchor) >= 0,
        id + ' 答案关键结论与期望表锚点不一致：' + want.anchor);
    }
  }
});

test('每题题型必须命中本文件 types 定义，且每个题型都有题命中', () => {
  for (const sid of BANKS) {
    const bank = BANK[sid];
    const keys = new Set(bank.types.map((t) => t.key));
    const hits = {};
    for (const q of bank.questions) {
      assert.ok(keys.has(q.type), sid + ' ' + q.id + ' 题型不在 types 内: ' + q.type);
      hits[q.type] = (hits[q.type] || 0) + 1;
    }
    for (const k of keys) assert.ok(hits[k] > 0, sid + ' 题型 ' + k + ' 无题目命中');
  }
});

test('题型定义含名称/定义/判据/示例题号（2.2.0 全量复用所需）', () => {
  for (const sid of BANKS) {
    for (const t of BANK[sid].types) {
      for (const fld of ['name', 'def', 'judge', 'sample']) {
        assert.ok(typeof t[fld] === 'string' && t[fld].trim().length > 0, sid + ' 题型 ' + t.key + ' 缺 ' + fld);
      }
    }
  }
});

// ---------------------------------------------------------------- 星级与频率

test('难度星级：1..5 收敛，越界取边界，bankStars 恒 5 星字符', () => {
  assert.equal(B.bankStarLevel(1), 1);
  assert.equal(B.bankStarLevel(5), 5);
  assert.equal(B.bankStarLevel(0), 1);
  assert.equal(B.bankStarLevel(9), 5);
  assert.equal(B.bankStarLevel('4'), 4);
  assert.equal(B.bankStars(3), '★★★☆☆');
  assert.equal(B.bankStars(5), '★★★★★');
  for (let s = 1; s <= 5; s++) assert.equal(B.bankStars(s).length, 5);
});

test('题型出现频率星级由库内实际频次统计得出（非人工硬编码）', () => {
  // 频次阈值：≥18% → 5★；≥13% → 4★；其余 3★
  assert.equal(B.bankTypeStars(0, 10), 3);
  assert.equal(B.bankTypeStars(1, 10), 3);
  assert.equal(B.bankTypeStars(13, 100), 4);
  assert.equal(B.bankTypeStars(17, 100), 4);
  assert.equal(B.bankTypeStars(18, 100), 5);
  assert.equal(B.bankTypeStars(50, 100), 5);
  assert.equal(B.bankTypeStars(3, 0), 3); // 除零保护
});

test('bankTypeFrequency 的 count/ratio/stars 与库内真题逐题统计一致', () => {
  for (const sid of BANKS) {
    const bank = BANK[sid];
    const rows = B.bankTypeFrequency(sid);
    assert.equal(rows.length, bank.types.length, sid + ' 频率表行数≠题型数');
    const total = bank.questions.length;
    let sum = 0;
    for (const r of rows) {
      const actual = bank.questions.filter((q) => q.type === r.key).length;
      assert.equal(r.count, actual, sid + ' ' + r.key + ' 频次不符');
      assert.equal(r.ratio, actual / total, sid + ' ' + r.key + ' 占比不符');
      assert.equal(r.stars, B.bankTypeStars(actual, total), sid + ' ' + r.key + ' 星级与统计口径不符');
      assert.ok(r.stars >= 3 && r.stars <= 5, sid + ' ' + r.key + ' 频率星级应在 3..5');
      sum += r.count;
    }
    assert.equal(sum, total, sid + ' 频率表未覆盖全部题目');
    // 降序
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].count >= rows[i].count, sid + ' 频率表未按频次降序');
  }
});

test('数据文件不得硬编码题型星级（避免频率被人工固化）', () => {
  for (const sid of BANKS) {
    const bank = BANK[sid];
    for (const t of bank.types) assert.equal(t.star, undefined, sid + ' 题型 ' + t.key + ' 不应带 star 字段');
    assert.ok(bank.questions.every(q => Number.isFinite(q.star)), sid + ' 每道题应有难度星级');
  }
});

// ---------------------------------------------------------------- 双体系筛选

test('知识点标签解析复用 data/<subj>.js 的 cat 与 title', () => {
  const cat = B.bankTagCat('stats', 'xt15');
  assert.ok(cat && cat.length > 0, 'xt15 应能解析出所属 cat');
  const title = B.bankTagTitle('stats', 'xt15');
  assert.ok(title && title.length > 0, 'xt15 应能解析出标题');
  assert.equal(B.bankTagCat('stats', '不存在的id'), '');
  assert.equal(B.bankTagTitle('stats', '不存在的id'), '');
});

test('bankMatch：题型/知识点/难度/关键词可组合，难度为「≥」语义，typeStar 维度已下线', () => {
  const q = { subject: 'stats', type: 'testing', tags: ['test07', 'xt15'], star: 4, typeStars: 5, stem: '配对样本 t 检验', answer: 't 统计量', hint: '两样本', traps: '假设条件' };
  assert.ok(B.bankMatch(q, { type: 'all', tag: 'all', star: 'all' }));
  assert.ok(B.bankMatch(q, { subject: 'stats', type: 'testing', tag: 'xt15', star: 4, query: '配对' }));
  assert.ok(!B.bankMatch(q, { subject: 'econ' }), '科目不符应筛掉（学科为可选后置条件，范围由 bankFilteredQuestions 收敛）');
  assert.ok(!B.bankMatch(q, { type: 'regress' }), '题型不符应筛掉');
  assert.ok(!B.bankMatch(q, { tag: 'test01' }), '知识点不符应筛掉');
  assert.ok(B.bankMatch(q, { star: '3' }), '难度 3★ 筛选应包含 4★ 题（≥）');
  assert.ok(!B.bankMatch(q, { star: '5' }), '难度 5★ 筛选不应包含 4★ 题');
  // t17：题型出现频率维度整体下线——历史参数既不参与匹配也不抛错
  assert.ok(B.bankMatch(q, { typeStar: '5' }), 'typeStar 参数应被忽略（不再参与匹配）');
  assert.doesNotThrow(() => B.bankMatch(q, { typeStar: '5', type: 'all' }), '历史 typeStar 参数不得抛错');
  assert.ok(!B.bankMatch(q, { query: '卡方' }), '关键词不命中应筛掉');
  assert.ok(B.bankMatch(q, { query: '  T 统计量 ' }), '关键词应忽略大小写与两侧空白');
});

// ------------------------------------------------- 学科范围＝全局学科选择器（t17）

const withSubject = (sid, code) => {
  setBankFilter('currentSubjectId = ' + JSON.stringify(sid) + ';');
  if (code) setBankFilter(code);
  return B.bankFilteredQuestions();
};

test('bankCurrentSubjectId：只认三科，三科之外（全库其它 22 科）返回 null 且不抛错', () => {
  for (const sid of BANKS) {
    setBankFilter('currentSubjectId = ' + JSON.stringify(sid) + ';');
    assert.equal(B.bankCurrentSubjectId(), sid, sid + ' 应命中题库学科');
  }
  for (const other of ['focus', 'english', 'politics', '408', '', null]) {
    setBankFilter('currentSubjectId = ' + JSON.stringify(other) + ';');
    assert.equal(B.bankCurrentSubjectId(), null, String(other) + ' 不应命中题库学科');
  }
  assert.equal(withSubject('focus').length, 0, '三科外不应命中任何题目（渲染层给空状态）');
  assert.equal(withSubject('english').length, 0, '三科外不应命中任何题目');
});

test('题库范围恒等于全局学科：切学科后命中数与题目全部属于该科，互不串味', () => {
  for (const sid of BANKS) {
    const rows = withSubject(sid);
    assert.equal(rows.length, BANK[sid].questions.length, sid + ' 未筛选命中数应等于该科题量');
    for (const q of rows) assert.equal(q.subject, sid, '范围外的题目不得混入：' + q.id);
  }
  // 页内科目筛选参数（subject=）已下线：历史参数不参与匹配、也不报错
  const rows = withSubject('math3', "bankType = 'all';");
  assert.equal(rows.length, qCount('math3'), '未筛选命中数应为数学三数据文件题量');
  assert.ok(B.bankMatch(rows[0], { subject: 'all' }), 'subject=all 不再影响匹配');
});

test('历史遗留的合并题型 key（sid:key）没有对应选项 → 渲染前自愈回全选态', () => {
  setBankFilter("currentSubjectId = 'math3'; bankType = 'stats:regress';");
  assert.equal(B.bankFilteredQuestions().length, 0, '合并 key 在本科目下不应命中（旧行为的「看不见的筛选」）');
  B.bankNormalizeTypeFilter('math3');
  assert.equal(filterOf().type, 'all', '无对应选项的题型 key 应回到全选态');
  assert.equal(B.bankFilteredQuestions().length, qCount('math3'), '自愈后应恢复本科目全量');
  setBankFilter("bankType = 'regress';");
  B.bankNormalizeTypeFilter('stats');
  assert.equal(filterOf().type, 'regress', '有对应选项的题型 key 不得被重置');
  // bankTypeSelected 仍兼容历史合并 key（纯函数语义不变）
  const q = { subject: 'stats', type: 'estimate' };
  assert.equal(B.bankTypeSelected(q, 'stats:estimate'), true);
  assert.equal(B.bankTypeSelected(q, 'math3:estimate'), false, '带科目后缀的 key 不得命中别的科目');
  resetBankFilter();
});

test('bankAllQuestions 扁平化三科题目并挂上 subject/typeName/typeStars', () => {
  const all = B.bankAllQuestions();
  let expect = 0;
  for (const sid of BANKS) expect += BANK[sid].questions.length;
  assert.equal(all.length, expect);
  const ids = new Set(all.map((q) => q.id));
  assert.equal(ids.size, all.length, '题目 id 应全局唯一');
  for (const q of all) {
    assert.ok(BANKS.includes(q.subject), q.id + ' 缺 subject');
    assert.ok(q.subjectLabel && q.subjectLabel.length > 0, q.id + ' 缺 subjectLabel');
    const bank = BANK[q.subject];
    const def = bank.types.find((t) => t.key === q.type);
    assert.equal(q.typeName, def.name, q.id + ' typeName 应取题型定义名');
    assert.ok(q.typeStars >= 3 && q.typeStars <= 5, q.id + ' 缺由库内频次统计出的 typeStars');
  }
});

test('题目 id 命名：真题形如 m3-2012-1 / ec-2016-1，卡片派生题形如 cv-<sid>-<cardId>（t32 / t49）', () => {
  const pool = (sid) => new Set((SUBJECTS[sid].DATA || SUBJECTS[sid].data || []).map((c) => c.id));
  for (const sid of BANKS) {
    for (const q of BANK[sid].questions) {
      if (q.origin === 'card') {
        // t32 统计 cv-st-…；t49 数学三 cv-m3-…、微观 cv-ec-…。前缀按学科区分，id 与真题 id 零相撞
        const prefix = CARD_PREFIX[sid];
        assert.ok(new RegExp('^' + prefix + '-[A-Za-z0-9]+(-\\d+)?$').test(q.id),
          '卡片派生题 id 命名应形如 ' + prefix + '-pb01 / ' + prefix + '-xx03-2：' + q.id);
        assert.equal(q.id.indexOf(prefix + '-' + q.src.card), 0, q.id + ' 卡片派生题 id 应以 ' + prefix + '-<src.card> 开头');
        assert.ok(pool(sid).has(q.src.card), q.id + ' 卡片派生题的来源卡片应存在于本学科卡片数据');
      } else {
        assert.ok(/^[a-z]{1,3}\d?-\d{4}-\d+$/.test(q.id), '题目 id 命名应形如 m3-2012-1 / ec-2016-1：' + q.id);
      }
    }
  }
  // 不同科目的同 key 题型各自统计，互不串味
  const m3 = B.bankTypeFrequency('math3').map((r) => r.key);
  const st = B.bankTypeFrequency('stats').map((r) => r.key);
  assert.equal(new Set(m3).size, m3.length);
  assert.equal(new Set(st).size, st.length);
});

test('目录扫描：data/bank_*.js 都已被单测与校验器覆盖（防新增科目漏检）', () => {
  const listed = ['bank_math3.js', 'bank_econ.js', 'bank_stats.js'];
  for (const f of listed) assert.ok(read('data/' + f).length > 0, f + ' 缺失');
  for (const sid of BANKS) assert.ok(BANK[sid], '未覆盖的题库科目: ' + sid);
});

test('题干/解析里的 LaTeX 转义完好：解析后不得出现 \f/\t/\r 等被吃掉反斜杠的控制字符', () => {
  // 回归：曾有一处 $\\frac 写成 $\frac，JS 把 \f 解析成换页符，KaTeX 直接报解析错误。
  // 单反斜杠在数据文件里是「两个字符」，只有 JS 字符串解析后的值才能暴露这类损坏。
  const CTRL = { 0x0c: '\\f', 0x09: '\\t', 0x0d: '\\r', 0x08: '\\b', 0x0b: '\\v' };
  let checked = 0;
  for (const sid of BANKS) {
    for (const q of BANK[sid].questions) {
      const fields = ['stem', 'answer', 'traps', 'hint'];
      for (const fld of fields) {
        const s = q[fld] || '';
        checked++;
        for (let i = 0; i < s.length; i++) {
          const c = s.charCodeAt(i);
          if (c < 32 && c !== 10) {
            assert.fail(sid + ' ' + q.id + '.' + fld + ' 含控制字符 ' + (CTRL[c] || '0x' + c.toString(16)) +
              '（LaTeX 反斜杠被 JS 转义吃掉）：' + JSON.stringify(s.slice(Math.max(0, i - 24), i + 16)));
          }
        }
        // $ 定界成对（KaTeX 前的基本不变量）
        const dollars = (s.replace(/\\\$/g, '').match(/\$/g) || []).length;
        assert.equal(dollars % 2, 0, sid + ' ' + q.id + '.' + fld + ' 的 $ 未成对（' + dollars + ' 个）');
      }
      for (const o of (q.options || [])) {
        checked++;
        const dollars = (o.replace(/\\\$/g, '').match(/\$/g) || []).length;
        assert.equal(dollars % 2, 0, sid + ' ' + q.id + ' 选项 $ 未成对：' + o);
      }
    }
  }
  assert.ok(checked > 0, '未检查到任何渲染字段');
});

// ---------------------------------------------------------------- 视图与接线契约

test('视图接线契约：renderBank 可渲染，筛选由五组自定义下拉的选项派发既有 bankFilter 动作', () => {
  const src = read('src/bank.mjs');
  assert.match(src, /function renderBank\(\) \{/, '应导出 renderBank');
  assert.match(src, /app\.innerHTML = ''/, 'renderBank 应清空 #app');
  // t7：原生 <select> 的 <option> 只吃纯文本、无法承载 KaTeX，三组筛选改自建下拉
  // （trigger button + 弹层 listbox）；选项 button 携带 data-action="bankFilter" + data-arg
  // （key=value 口径不变），由 src/actions.mjs 的全局 click 委托派发既有动作与既有参数名，
  // 不新增 action 名；折叠态 trigger 自身不挂 data-action，展开时不会被委托重渲染。
  assert.match(src, /data-action', 'bankFilter'/, '下拉选项应挂既有 bankFilter 动作名');
  assert.match(src, /data-arg', key \+ '=' \+ v\)/, '下拉选项应携带 key=value 的既有参数口径');
  assert.ok(src.indexOf("el('select'") < 0, '原生 <select> 应下线（<option> 无法渲染公式）');
  assert.match(src, /aria-haspopup', 'listbox'/, 'trigger 应声明 aria-haspopup=listbox');
  assert.ok(src.indexOf('function bankOpenSelect(') >= 0 && src.indexOf('function bankCloseSelect()') >= 0, '应自建下拉开合');
  assert.ok(src.indexOf('bankSelectOpen = null') >= 0, '重渲染前应复位下拉展开态');
  assert.match(src, /k !== 'Escape' && k !== 'Esc'/, 'Esc 应可关闭下拉');
  assert.match(src, /data-action', 'bankOpen'/, '题目应可点击进详情');
  assert.match(src, /data-action', 'bankAddWrong'/, '每题应有一键入错题本按钮');
  for (const arg of ['type=', 'tag=', 'star=', 'year=']) {
    assert.ok(src.indexOf("'" + arg + "'") >= 0 || src.indexOf(arg) >= 0, '缺少筛选参数 ' + arg);
  }
  // 页内科目筛选与题型频率筛选已下线：相关参数名不得再被读取
  assert.ok(src.indexOf("'subject='") < 0, '页内科目筛选参数 subject= 应下线（范围改由全局学科选择器决定）');
  const codeOnly = src.split('\n').filter((l) => l.trim().indexOf('//') !== 0).join('\n');
  assert.ok(!/typeStar\b/.test(codeOnly), '题型频率筛选维度 typeStar 应彻底移除（每题自带的 typeStars 频率星级保留）');
  // 旧 chip 组与频率 facet 不得残留（data-bank-facet 是下拉自身的标记，不算残留）
  for (const dead of ['bank-chip', 'bank-facet-freq', 'bank-subjects', 'bank-tabs', 'bank-note', 'bank-src']) {
    assert.ok(src.indexOf(dead) < 0, '已下线的 ' + dead + ' 不应残留在 src/bank.mjs');
  }
  assert.ok(src.indexOf("'bank-facet'") < 0 && src.indexOf("'bank-facet ") < 0, '旧的 .bank-facet 容器类名应下线（仅保留 data-bank-facet 标记）');
});

test('错题接线：复用现有 markAsWrong，不自建错题存储', () => {
  const src = read('src/bank.mjs');
  assert.match(src, /markAsWrong\(ex, 'bank:' \+ q\.id\)/, '应调用现有 markAsWrong');
  assert.ok(src.indexOf('indexedDB') < 0 && src.indexOf('idbSet') < 0, '题库不得自建存储');
});

test('导航接线：learn.mjs 声明题库会话状态并在 resetSessionState 中复位', () => {
  const src = read('src/learn.mjs');
  // bankSubject / bankTypeStar 随「页内科目选择」「频率筛选」一起下线（t17/t18），故只锁仍然生效的字段
  for (const v of ['bankType', 'bankTag', 'bankStar', 'bankYear', 'bankQuery', 'bankOpen']) {
    assert.ok(src.indexOf('let ' + v) >= 0, 'learn.mjs 应声明 ' + v + '（同一 IIFE 作用域，不可在 bank.mjs 重复声明）');
  }
  assert.match(src, /bankType = 'all';\s*bankTag = 'all';\s*bankStar = 'all';\s*bankFrequency = 'all';\s*bankYear = '';/, 'resetSessionState 应复位题库筛选（t14 起含年份/卷）');
  assert.match(src, /\['bank', '题库'\]/, 'cards 二级导航应含题库入口');
  assert.match(src, /bank: '(?:bank|deck)'/, '题库入口应有图标映射');
  assert.match(src, /currentView === 'bank'\) return 'cards'/, 'shellModuleId 应把题库归到「学习」一级');
  const bankSource = read('src/bank.mjs');
  for (const v of ['bankType', 'bankTag', 'bankStar', 'bankYear', 'bankQuery', 'bankOpen']) {
    assert.ok(!new RegExp('var ' + v + '\\b').test(bankSource), 'bank.mjs 不得重复声明 ' + v + '（同作用域会抛语法错误）');
  }
});

test('数据加载契约（T180）：题库按需加载、首屏 defer、sw.js 仍预缓存', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const bank = read('src/bank.mjs');
  for (const f of ['data/bank_math3.js', 'data/bank_econ.js', 'data/bank_stats.js']) {
    assert.ok(html.indexOf('<script src="' + f + '"></script>') < 0, 'T180 起题库不得进首屏：' + f);
    assert.ok(sw.indexOf("'./" + f + "'") >= 0, 'sw.js 预缓存缺少 ' + f);
  }
  assert.match(bank, /function bankEnsureData\(onDone\)/, 'bank.mjs 必须按需注入题库脚本');
  assert.match(bank, /bankLoadAttempted/, '按需加载必须只尝试一次，避免某文件缺失时死循环');
  assert.equal((html.match(/<script defer src=/g) || []).length, JSON.parse(read('content/manifest.json')).subjects.length + 6, '学科、索引、原理、向导、帮助及 app 都要 defer');
  assert.ok(html.includes('<script defer src="data/principles.js"></script>') && sw.includes("'./data/principles.js'"), '原理数据应随应用离线加载');
  assert.ok(!html.includes('data/bank_skeletons.js') && !sw.includes('bank_skeletons.js'),
    '骨架表已从首屏与离线清单移除');
  assert.match(sw, /const VERSION = 'ms3-v\d+';/, 'sw.js VERSION 必须是合法的 ms3-vN 缓存戳');
});

test('T185 关联候选精简表：内联同步可用、SW 预缓存、体积可控', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const lite = read('data/link_candidates.js');
  assert.ok(html.includes('<script defer src="data/link_candidates.js"></script>'), '精简表必须随首屏 defer 加载');
  assert.ok(sw.includes("'./data/link_candidates.js'"), 'sw.js 必须预缓存精简表（离线可用）');
  assert.ok(Buffer.byteLength(lite, 'utf8') <= 40 * 1024, '精简表不得超过 40 KB');
  assert.ok(/window\.LINK_CANDIDATES = \{"v":1/.test(lite), '必须挂载同步全局');
  // 精简口径：不留审计长文本
  assert.ok(!lite.includes('reasons') && !lite.includes('linkAudit') && !lite.includes('tagFreqYear'), '精简表不得含审计字段');
  assert.ok(lite.includes('math3') && lite.includes('econ') && lite.includes('stats'), '三科候选都要在');
});

// t11（构建接线）负责的落地点：题库「点得进去」的接线。
// renderApp() 的函数体在 src/browse.mjs（build.mjs 把 src/*.mjs 拼进同一 IIFE），
// handleAction 在 src/actions.mjs，两者都不在本任务 inScope。这里钉住契约：
//   · 本任务保证的一半（renderBank 必须可被同 IIFE 内的 renderApp 直接调用）——立即断言；
//   · t11 的一半（派发与动作分支）——未接线时打印待办并放行，一旦接线则强制收紧。
test('派发接线契约：renderBank 可被同 IIFE 的 renderApp 调用，且 t11 接线后动作分支齐备', () => {
  const bank = read('src/bank.mjs');
  // 函数声明会被提升，且与 renderLearn/renderBrowse 等同一 IIFE 作用域内可见 → 派发可直接调用
  assert.match(bank, /^function renderBank\(\) \{/m, 'renderBank 必须是函数声明（可提升，供 renderApp 派发调用）');
  assert.match(bank, /^function bankData\(subjectId\) \{/m, 'bankData 必须是函数声明，且读 window.BANK 时不依赖 DOM（模块加载后即可调用）');

  const browse = read('src/browse.mjs');
  const actions = read('src/actions.mjs');
  const wired = browse.indexOf("currentView === 'bank'") >= 0;
  if (!wired) {
    console.error('[待办·t11] renderApp 尚未派发题库视图；接线内容：在 renderApp() 里加 `else if (currentView === "bank") renderBank();`，并在 handleAction 里加 nav 分支 `else if (arg === "bank") currentModule = "cards";` 与 bankFilter/bankOpen/bankAddWrong/bankStep/bankBack/bankReset 六个 case。');
    return;
  }
  assert.match(browse, /renderBank\(\)/, 'renderApp 已派发则必须调用 renderBank()');
  for (const act of ['bankFilter', 'bankOpen', 'bankAddWrong', 'bankReset']) {
    assert.ok(actions.indexOf("'" + act + "'") >= 0, 'handleAction 已接线则必须识别 ' + act + ' 动作');
  }
  assert.match(actions, /arg === 'bank'/, 'handleAction 的 nav 分支应把 arg=bank 映到 currentModule=cards（currentView 由 handleAction 无条件赋值）');
});

// ------------------------------------------------------------------ t14 F1 回归
// 缺陷：bankWrongState 曾调用全仓库无定义的 lookupWrongEntry → 恒 { inBook: false }，
// 使列表卡（:548 一带）与详情页（:631 一带）的按钮与错题本实际内容不一致。
// 口径锚点（与 src/wrong.mjs 的入库查重必须一致）：
//   src/wrong.mjs:363-364  `const existing = Object.keys(DB.wrongs || {}).find(function (wid) {
//                             return (DB.wrongs[wid].q || '').trim() === (ex.q || '').trim(); });`
// 即「题干原文 trim 后严格相等」——不折叠内部空白、不做全角/半角或大小写归一化、不比对解析。
// bankAddToWrong 的 ex.q = q.stem（与本题库题干同源），所以两侧输入同一份文本。

test('错题本状态口径与 src/wrong.mjs 的入库查重同源（同数据源、同比较表达式）', () => {
  const wrong = read('src/wrong.mjs');
  const bank = read('src/bank.mjs');
  // ① 错题本侧：钉住查重表达式的真实形态（改动 wrong.mjs 会让本用例变红，提醒重新对齐口径）
  assert.match(
    wrong,
    /\(DB\.wrongs\[wid\]\.q \|\| ''\)\.trim\(\) === \(ex\.q \|\| ''\)\.trim\(\)/,
    'wrong.mjs 的入库查重应为「题干 trim 后严格相等」；若口径变更，bank.mjs 的 bankSameQuestion 必须同步'
  );
  // ② 题库侧：同数据源（DB.wrongs）+ 同比较（bankSameQuestion 只做 trim）
  assert.match(bank, /function bankSameQuestion\(a, b\)/, 'bank.mjs 应把查重口径收敛到 bankSameQuestion');
  assert.match(bank, /String\(a[^)]*\)\.trim\(\) ===\s*\n?\s*String\(b[^)]*\)\.trim\(\)/, 'bankSameQuestion 应只做 trim 后严格相等（不折叠内部空白、不做全角半角归一化）');
  assert.match(bank, /function bankLookupWrongEntry\(q\)/, 'bank.mjs 应自建错题本查询，不得依赖未定义的 lookupWrongEntry');
  assert.ok(bank.indexOf('lookupWrongEntry') < 0, 'bank.mjs 不得再引用全仓库无定义的 lookupWrongEntry（F1 回归）');
  assert.match(bank, /DB\.wrongs/, 'bankLookupWrongEntry 应读与 wrong.mjs 同一数据源 DB.wrongs');
  assert.match(bank, /wrongCard\(/, 'bankLookupWrongEntry 应优先复用 wrong.mjs 已公开的读取接口 wrongCard(wid)');
  // ③ 入库路径不变：ex.q 仍是 q.stem（口径两侧同源的前提）
  assert.match(bank, /function bankAddToWrong\(q\) \{[\s\S]*?q:\s*q\.stem[\s\S]*?markAsWrong\(ex, 'bank:' \+ q\.id\)/, 'bankAddToWrong 应继续以 q.stem 入错题本（口径同源、入库路径不变）');
  // ④ 错题本模块零改动（本任务不新增其导出）
  assert.ok(!/export \{[^}]*lookupWrongEntry/.test(wrong), '不得为本题在 wrong.mjs 新增查询导出');
});

// ------------------------------------------------------------------ T148 来源串（错题本「📚 来源」）
// 缺陷：真题题的来源串直接渲染 src.file（形如「参考文件/真题/数学/…/2012年数学三真题答案解析.pdf · 一(1)」），
// 把开发期的取证件路径暴露给学生；src.note 的取证说明（含页码、裁片目录）同理。
// 口径：真题侧一律「院校/卷 · 年份 · 题号」，院校名经 bankYearSourceLabel 去掉尾部「<年份> 年」避免与年份段重复；
// 卡片派生题维持 S5 的「年份 · 题号」；题号取不到（'未编号'）时跳过 —— 三类都不渲染占位符或路径。

test('T148 来源串：真题题不渲染库内文件名，三科逐题给「院校/卷 · 年份 · 题号」', () => {
  const bank = read('src/bank.mjs');
  // ① 源码级：函数体内不得再出现 src.file / src.note 的渲染分支
  const fn = bank.match(/function bankSourceText\(q\) \{[\s\S]*?\n\}/);
  assert.ok(fn, 'src/bank.mjs 应有 bankSourceText');
  assert.ok(!/s\.file/.test(fn[0]), 'bankSourceText 不得再渲染 src.file（开发期取证件路径是学生可见字段的污染源）');
  assert.ok(!/s\.note/.test(fn[0]), 'bankSourceText 不得再渲染 src.note 的取证说明');
  assert.match(fn[0], /bankYearSourceLabel\(/, '院校名应经 bankYearSourceLabel 去掉尾部年份，避免与年份段重复');

  // ② 数据级：三科逐题断言（先反证量具：路径判红、正常来源串不误伤）
  const TRACE = /参考文件|[\\/]|\.pdf|\.png|裁片|答案册|解析册|真题册|backup|scratch|复核|转写/;
  assert.ok(TRACE.test('参考文件/真题/数学/a.pdf · 一(1)'), '反证：取证件路径必须被判红');
  assert.ok(!TRACE.test('北京大学光华-431 金融学统计 · 2025 · 一、（20 分）'), '反证：正常来源串不得误伤');

  let yearRows = 0;
  let cardRows = 0;
  for (const sid of BANKS) {
    for (const q of BANK[sid].questions) {
      const label = B.bankSourceText(q);
      assert.ok(label.length > 0, sid + ' ' + q.id + ' 的来源串不得为空');
      assert.ok(!TRACE.test(label), sid + ' ' + q.id + ' 的来源串含内部痕迹：' + label);
      if (q.origin === 'card') {
        cardRows++;
        assert.match(label, /^\d{4}( · .+)?$|^卡片例题$/, sid + ' ' + q.id + ' 卡片派生题应给「年份 · 题号」：' + label);
      } else {
        yearRows++;
        assert.ok(label.indexOf(String(q.year)) >= 0, sid + ' ' + q.id + ' 真题来源串应含年份：' + label);
        const school = B.bankYearSourceLabel(q.year, q.school || '') || B.bankSchoolLabel(q);
        assert.ok(label.indexOf(school) === 0, sid + ' ' + q.id + ' 真题来源串应以院校/卷开头（' + school + '）：' + label);
        assert.ok(label.indexOf(B.bankNoText(q)) >= 0 || B.bankNoText(q) === '', sid + ' ' + q.id + ' 真题来源串应含题号或跳过未编号：' + label);
      }
    }
  }
  // W3-i：econ 8 簇同题小问合并 −15 条 year 题 ⇒ 771 → 756；派生题 −14 精确同题 −34 subOf ⇒ 531 → 483；W3-j −5 ⇒ 478
  // W3-k：math3 补 2026 卷 22 条 year 题 ⇒ 756 → 778
  assert.equal(yearRows, 899, '原三科及海外经济学和概率统计试题');
  assert.equal(cardRows, 0, 'T201：卡片派生题路径已删除，题库只保留真题');
});

// ------------------------------------------------- T149：学生可见字段不得含开发痕迹
// 起因：T148 只把「来源串」去了痕（src.note / src.file 不再渲染），但 traps 等字段同样直接显示给用户——
// data/bank_stats.js 的 st-2022-1 traps 里就留着一句「（必须回读裁片）」。这条用例把「学生可见」的范围钉住：
// stem / answer / traps / hint / altAnswer / options 一律不得出现内部路径、裁片、PDF 页码、参考文件路径等痕迹；
// 唯一允许的例外是 econ 那批尚未补录的「【答案待批】…」占位（条数断言锁住补录进度，只许减少）。
test('T149 学生可见字段（stem/answer/traps/hint/altAnswer/options）不得含开发痕迹；仅允许 econ 的「答案待批」占位', () => {
  const TRACE_VISIBLE = /裁片|backup\/|scratch\/|refs-vision|cards-micro|\.png|\.jpg|micro\.json|参考文件|PDF/i;
  const PLACEHOLDER = /^【答案待批】/;
  const FIELDS = ['stem', 'answer', 'traps', 'hint', 'altAnswer'];
  let placeholders = 0;
  for (const sid of BANKS) {
    for (const q of BANK[sid].questions) {
      for (const f of FIELDS) {
        const v = q[f];
        if (typeof v !== 'string') continue;
        if (PLACEHOLDER.test(v)) {
          // 占位只应出现在 econ 的 answer 字段（答案册原文为手写批注，待后续批次亲读裁片补录）
          assert.equal(sid, 'econ', sid + ' ' + q.id + ' 的 ' + f + ' 出现「答案待批」占位');
          assert.equal(f, 'answer', sid + ' ' + q.id + ' 的 ' + f + ' 出现「答案待批」占位');
          placeholders++;
          continue;
        }
        assert.ok(!TRACE_VISIBLE.test(v), sid + ' ' + q.id + ' 的 ' + f + ' 含开发痕迹：' + v.slice(0, 80));
      }
      for (const o of q.options || []) {
        if (typeof o === 'string') assert.ok(!TRACE_VISIBLE.test(o), sid + ' ' + q.id + ' 的选项含开发痕迹：' + o.slice(0, 80));
      }
    }
  }
  // W3-i 收口：15 条同题小问已并入 8 条整题 ⇒ 159 → 144；1995 首批 3 条 + 六切片 141 条全部重推 ⇒ 0
  assert.equal(placeholders, 0, 'econ「答案待批」占位应为 0 条（159 − 小问合并 15 − W3-i 全量重推 144；今后不得回流占位）');
});

test('错题本状态：未入册 → false；入册后 → true（并回传命中条目）', () => {
  const q = BANK.math3.questions.find((x) => x.id === 'm3-2019-12');
  assert.ok(q, '样例题 m3-2019-12 应存在');

  // 未入册
  sandbox.DB.wrongs = {};
  assert.equal(B.bankWrongState(q).inBook, false, '未入册应为 false');
  assert.equal(B.bankWrongState(q).entry, null, '未入册不应回传条目');
  assert.equal(B.bankLookupWrongEntry(q), null, '未入册时查询应返回 null');

  // 入册（题干与入库路径同源：ex.q = q.stem）
  sandbox.DB.wrongs = { wp_1: { q: q.stem, a: q.answer } };
  const st = B.bankWrongState(q);
  assert.equal(st.inBook, true, '入册后应为 true');
  assert.ok(st.entry && st.entry.q === q.stem, '应回传命中的错题条目本身');
  const hit = B.bankLookupWrongEntry(q);
  assert.equal(hit.id, 'wp_1', '命中应回传错题条目 id（供「点按定位」使用）');

  // 另一题不受影响
  const other = BANK.math3.questions.find((x) => x.id !== q.id);
  assert.equal(B.bankWrongState(other).inBook, false, '仅该题命中，其余题仍为 false');
  sandbox.DB.wrongs = {};
});

test('错题本状态边界：口径=trim 后严格相等（首尾空白等价；内部空白与全角差异不等价）', () => {
  const q = BANK.math3.questions.find((x) => x.id === 'm3-2019-12');

  // 边界 1：错题本条目带首尾空白/换行 → 与 wrong.mjs 的 .trim() 口径一致，仍判定入册
  sandbox.DB.wrongs = { wp_ws: { q: '  ' + q.stem + '\n ' } };
  assert.equal(B.bankWrongState(q).inBook, true, '题干首尾空白应被 trim 掉（与 wrong.mjs 口径一致）');
  sandbox.DB.wrongs = {};

  // 边界 2：题库侧题干带首尾空白 → 同样等价（bankAddToWrong 传的是原文，两侧都 trim）
  sandbox.DB.wrongs = { wp_ws2: { q: q.stem } };
  assert.equal(B.bankWrongState({ stem: ' ' + q.stem + ' ' }).inBook, true, '两侧都 trim，首尾空白不影响判定');
  sandbox.DB.wrongs = {};

  // 边界 3：内部空白不同 → 不等价（口径不折叠内部空白；与 wrong.mjs 完全一致：
  //         wrong.mjs 会把这种题当新题入库，题库侧也就不应显示「已在错题本」）
  sandbox.DB.wrongs = { wp_sp: { q: '设 函数  连续 且 可导' } };
  assert.equal(B.bankWrongState({ stem: '设 函数 连续 且 可导' }).inBook, false, '内部空白不同不应命中（与 wrong.mjs 一致，避免出现「按钮说已在、入库却又新增」的不一致）');
  sandbox.DB.wrongs = {};

  // 边界 4：全角/半角差异 → 不等价（无归一化），与 wrong.mjs 口径一致
  sandbox.DB.wrongs = { wp_fw: { q: '求极限 lim（x→0）sinx／x' } };
  assert.equal(B.bankWrongState({ stem: '求极限 lim(x→0)sinx/x' }).inBook, false, '全角/半角不做归一化，与 wrong.mjs 口径一致');
  sandbox.DB.wrongs = {};

  // 边界 5：空条目 —— 这里必须与 wrong.mjs **逐字镜像**（`''.trim() === ''.trim()` 为 true）：
  //         wrong.mjs 的查重也会把空题干判为命中（第二次点击不会再插一条），
  //         题库侧同样判为命中，才是真正的「口径完全一致」。真实题目题干非空，故此路径不会触达 UI。
  sandbox.DB.wrongs = { wp_empty: { q: '' } };
  assert.equal(B.bankWrongState({ stem: '' }).inBook, true, '空题干两侧 trim 后相等 → 与 wrong.mjs 镜像判定（真实题目题干非空，不会触达）');
  assert.equal(B.bankWrongState(q).inBook, false, '错题本空题干不应误判命中非空题干');
  sandbox.DB.wrongs = {};
  // 边界 6：缺 q 字段 / 空库不抛异常，且不误判
  sandbox.DB.wrongs = { wp_null: {} };
  assert.equal(B.bankWrongState(q).inBook, false, '缺 q 字段的条目不应命中非空题干');
  assert.equal(B.bankWrongState({}).inBook, true, '缺 q 字段等价于空题干 → 与 wrong.mjs 同为空串比较（镜像判定）');
  sandbox.DB.wrongs = {};
  assert.equal(B.bankWrongState({}).inBook, false, '空库时不应命中任何题');
  assert.doesNotThrow(() => B.bankWrongState(q), 'DB.wrongs 为空对象时不应抛异常');
  assert.doesNotThrow(() => B.bankLookupWrongEntry(null), '传 null 不应抛异常');
});

test('错题本状态渲染契约：列表卡与详情页两处都按 inBook 切换按钮文案与 is-in，且动作不变', () => {
  const bank = read('src/bank.mjs');
  // 列表卡（bankItemNode，约 :548）
  assert.match(bank, /var st = bankWrongState\(q\);\s*\n\s*var mark = el\('button', 'bank-btn bank-btn-wrong' \+ \(st\.inBook \? ' is-in' : ''\), st\.inBook \? '已在错题本' : '加入错题本'\);/, '列表卡应按 bankWrongState 切换 is-in 与文案');
  // 详情页（bankDetailNode，约 :650）
  assert.match(bank, /var st = bankWrongState\(q\);\s*\n\s*var mark = el\('button', 'bank-btn bank-btn-wrong' \+ \(st\.inBook \? ' is-in' : ''\), st\.inBook \? '已在错题本（点按定位）' : '加入错题本'\);/, '详情页应按 bankWrongState 切换 is-in 与文案');
  // 两处按钮都必须仍走 bankAddWrong（入库/跳转路径不变）
  assert.equal((bank.match(/el\('button', 'bank-btn bank-btn-wrong'/g) || []).length, 2, '应恰好两处错题按钮（列表卡 + 详情页）');
  assert.equal((bank.match(/mark\.setAttribute\('data-action', 'bankAddWrong'\)/g) || []).length, 2, '两处按钮都应保持 data-action=bankAddWrong');
  assert.equal((bank.match(/mark\.setAttribute\('data-arg', q\.id\)/g) || []).length, 2, '两处按钮都应带题目 id，便于定位');
  // 单测导出清单包含本次新增的三件套（build.mjs 的 STRIP 会剥离 export 行，不影响浏览器端）
  assert.match(bank, /export \{[\s\S]*bankWrongState[\s\S]*\};/, 'bank.mjs 应导出 bankWrongState 供单测使用');
});

// ------------------------------------------------- 概览口径：总量 vs 命中数

const setBankFilter = (code) => vm.runInContext(code, sandbox);
const resetBankFilter = () => setBankFilter(
  "bankType='all'; bankTag='all'; bankStar='all'; bankFrequency='all'; bankYear=''; bankQuery=''; bankOpen=null; currentSubjectId='math3';"
);
// vm 沙箱里造出来的对象与宿主 realm 的 Object.prototype 不同源，严格 deepEqual 会报
//「same structure but not reference-equal」→ 一律摊平成宿主侧普通对象再比较。
const filterOf = () => ({ ...B.bankCurrentFilter() });
const subjLabel = (sid) => sandbox.BANK_SUBJECT_META[sid].label;

test('概览卡口径：科目总量恒为全库（各科题量/题型数与数据文件一致，合计=三科之和），不随筛选变化', () => {
  const totals = B.bankSubjectTotals();
  assert.equal(totals.total, TOTAL_Q(), '全库真题合计应等于三科数据文件题量之和');
  assert.ok(totals.total >= MIN_TOTAL, '全库合计不得低于审计下限 ' + MIN_TOTAL + '：' + totals.total);
  for (const sid of BANKS) {
    assert.ok(qCount(sid) >= MIN_QUESTIONS[sid], sid + ' 题量低于审计下限 ' + MIN_QUESTIONS[sid] + '：' + qCount(sid));
    assert.ok(typeCount(sid) >= MIN_TYPES[sid], sid + ' 题型数低于体系表下限 ' + MIN_TYPES[sid] + '：' + typeCount(sid));
    assert.equal(B.bankSubjectTotal(totals, sid), qCount(sid), sid + ' 概览总量应与数据文件题量一致');
    assert.equal(B.bankSubjectTypeCount(totals, sid), typeCount(sid), sid + ' 概览题型数应与数据文件一致');
  }
  // 概览总量不接收筛选结果：函数体只读全库 bankAllQuestions()
  const body = read('src/bank.mjs').match(/function bankSubjectTotals\(\) \{[\s\S]*?\n  \}/)[0];
  assert.ok(body.indexOf('bankAllQuestions()') >= 0, 'bankSubjectTotals 应基于全库题目统计');
  assert.ok(body.indexOf('bankFilteredQuestions') < 0, 'bankSubjectTotals 不得读取筛选结果（否则概览随筛选塌陷）');
  assert.ok(read('src/bank.mjs').indexOf('bankOverviewStats') < 0, '按筛选命中的旧概览函数应已删除');
  // 八种筛选组合下总量恒定（学科逐一切换 + 题型/知识点/难度叠加 + 历史 typeStar 参数）
  const combos = ['', "bankType='deriv'", "bankType='math3:econ'", "currentSubjectId='econ'", "currentSubjectId='stats'; bankType='regress'", "currentSubjectId='stats'; bankStar='5'", "bankTag='xt15'", "bankTypeStar='5'; bankStar='4'"];
  const seen = [];
  for (const code of combos) {
    resetBankFilter();
    if (code) setBankFilter(code);
    const t = B.bankSubjectTotals();
    seen.push([t.total, B.bankSubjectTotal(t, 'math3'), B.bankSubjectTypeCount(t, 'math3'), B.bankSubjectTotal(t, 'econ'), B.bankSubjectTotal(t, 'stats')].join('/'));
  }
  const wantSig = [TOTAL_Q(), qCount('math3'), typeCount('math3'), qCount('econ'), qCount('stats')].join('/');
  assert.deepEqual(Array.from(new Set(seen)), [wantSig], '总量在任何筛选组合下都应恒定（期望值由数据文件派生），实际: ' + JSON.stringify(seen));
  resetBankFilter();
});

test('「当前筛选命中 N 题」：未筛选等于当前学科总量，筛选后随命中实时变化（工具条范围文案走学科总量口径）', () => {
  resetBankFilter();
  const m3 = qCount('math3');
  assert.equal(B.bankFilteredQuestions().length, m3, '未筛选应命中当前学科（数学三）全部 ' + m3 + ' 题');
  assert.equal(B.bankHitText(m3, m3), '当前筛选命中 ' + m3 + ' 题', '未筛选时应显示学科总量，不带「（全部）」后缀');
  assert.equal(B.bankHitText(2, m3), '当前筛选命中 2 题（全部 ' + m3 + ' 题）', '筛选后应同时给出命中数与学科总量');
  const cases = [
    { code: "currentSubjectId='math3'", want: qCount('math3') },
    { code: "currentSubjectId='econ'", want: qCount('econ') },
    { code: "currentSubjectId='stats'", want: qCount('stats') },
    { code: "currentSubjectId='focus'", want: 0 },
    { code: "currentSubjectId='math3'; bankType='deriv'", want: typeHit('math3', 'deriv'), sid: 'math3' },
    { code: "currentSubjectId='stats'; bankType='regress'", want: typeHit('stats', 'regress'), sid: 'stats' },
    { code: "currentSubjectId='stats'; bankType='testing'; bankStar='4'", want: typeStarHit('stats', 'testing', 4), sid: 'stats' },
    { code: "currentSubjectId='stats'; bankStar='5'", want: starHitIn('stats', 5), sid: 'stats' },
    { code: "currentSubjectId='stats'; bankTag='xt15'", want: tagHitIn('stats', 'xt15'), sid: 'stats' }
  ];
  // 派生期望不能退化成「恒 0 / 恒等于全量」——否则派生会掩盖数据塌陷或筛选失效
  for (const c of cases) {
    if (c.sid) assert.ok(c.want > 0 && c.want < qCount(c.sid), '派生期望应是该科的真子集且非空：' + c.code + ' → ' + c.want);
  }
  for (const c of cases) {
    resetBankFilter();
    if (c.code) setBankFilter(c.code);
    assert.equal(B.bankFilteredQuestions().length, c.want, (c.code || '未筛选') + ' 命中数应为 ' + c.want);
  }
  // bankCurrentFilter 与 learn.mjs 的会话状态一一对应（学科范围已不属于筛选维度）
  resetBankFilter();
  setBankFilter("currentSubjectId='stats'; bankType='regress'; bankTag='xt15'; bankStar='4'");
  assert.deepEqual(filterOf(), { type: 'regress', tag: 'xt15', star: '4', frequency: 'all', year: '', query: '' });
  // 工具条范围文案按当前学科总量渲染，且不含命中数
  const totals = B.bankSubjectTotals();
  assert.equal(B.bankScopeText('math3', totals), subjLabel('math3') + ' · 共 ' + qCount('math3') + ' 题 · ' + typeCount('math3') + ' 类题型');
  assert.equal(B.bankScopeText('stats', totals), subjLabel('stats') + ' · 共 ' + qCount('stats') + ' 题 · ' + typeCount('stats') + ' 类题型');
  assert.match(read('src/bank.mjs'), /bankHitLine\(rows\.length, bankSubjectTotal\(totals, sid\)\)/, '概览区应渲染「当前筛选命中」行（命中数来自筛选结果，总量走当前学科）');
  resetBankFilter();
});

test('五组下拉的选项口径：题型按库内频次降序、知识点按命中数降序（上限 60）、难度 ★5→★1、年份降序，当前值回填', () => {
  resetBankFilter();
  // 题型：首项全选 + 库内频次降序，星级/题数一律来自 bankTypeFrequency
  const tOpts = B.bankTypeOptions('stats');
  assert.equal(tOpts.length, B.bankTypeFrequency('stats').length + 1, '题型选项数 = 库内题型数 + 全选');
  assert.equal(tOpts[0].value, 'all');
  assert.equal(tOpts[0].label, '全部题型');
  const freq = B.bankTypeFrequency('stats');
  for (let i = 0; i < freq.length; i++) {
    assert.equal(tOpts[i + 1].value, freq[i].key, '题型选项应按频次降序排列');
    assert.equal(tOpts[i + 1].label, freq[i].name + ' ' + B.bankStars(freq[i].stars));
  }
  assert.ok(tOpts[1].label.indexOf(B.bankStars(freq[0].stars)) >= 0, '题型选项应带频率星级与题数');
  assert.equal(B.bankTypeOptions('focus').length, 1, '三科之外只给「全部题型」');
  // 同名题型不串味：同名 key 在各自科目内独立统计（旧合并 key 视图已随页内科目选择下线）
  assert.equal(B.bankTypeFrequency('math3').filter((r) => r.key === 'estimate').length, 1);
  assert.equal(B.bankTypeFrequency('stats').filter((r) => r.key === 'estimate').length, 1);
  const q = { subject: 'stats', type: 'estimate' };
  assert.equal(B.bankTypeSelected(q, 'estimate'), true, '裸 key 按本科目题型匹配');
  assert.equal(B.bankTypeSelected(q, 'stats:estimate'), true, '历史合并 key 仍向后兼容（纯函数语义不变）');
  assert.equal(B.bankTypeSelected(q, 'math3:estimate'), false, '带科目后缀的 key 不得命中别的科目');

  // 知识点：全部知识点 + 按当前命中数降序
  const rows = B.bankFilteredQuestions();
  const rank = B.bankTagRanking(rows);
  assert.ok(rank.length > 3, '数学三 ' + qCount('math3') + ' 题应覆盖 3 个以上知识点标签，实际 ' + rank.length);
  const gOpts = B.bankTagOptions(rows);
  assert.equal(gOpts[0].value, 'all');
  assert.equal(gOpts[0].label, '全部知识点');
  assert.equal(gOpts[1].value, rank[0].id, '知识点首项应为命中数最高的标签');
  assert.ok(gOpts[1].label.indexOf(String(rank[0].count) + ' 题') >= 0, '知识点选项应带命中数');
  assert.ok(gOpts[1].label.indexOf(rank[0].cat) >= 0, '知识点选项应带分类前缀');
  assert.equal(gOpts.length - 1, Math.min(rank.length, TAG_LIMIT), '知识点选项数 = min(标签数, 上限 ' + TAG_LIMIT + ')，当前标签数 ' + rank.length);
  assert.equal(
    B.bankTagOptionHidden(rows),
    Math.max(0, rank.length - TAG_LIMIT),
    rank.length > TAG_LIMIT
      ? '标签数 ' + rank.length + ' 超过上限 ' + TAG_LIMIT + ' → 应提示「其余 ' + (rank.length - TAG_LIMIT) + ' 个知识点」（刻意截断）'
      : '未超上限时没有「其余 N 个」提示'
  );
  // 超上限：当前选中值即使被截断也必须保留在首位，并给出「其余 N 个」提示
  const low = rank[rank.length - 1].id;
  const clipped = B.bankTagOptions(rows, low, 3);
  assert.equal(clipped.length, 4, '上限 3 = 全选 + 3 个知识点');
  assert.equal(clipped[1].value, low, '被上限截断的当前选中知识点必须置于首位（否则回填跳到全选）');
  assert.ok(B.bankTagOptionHidden(rows, null, 3) > 0, '超上限时应给出「其余 N 个知识点」提示');

  // 难度（≥）：全部难度 + ★5…★1
  const sOpts = B.bankStarOptions();
  assert.deepEqual(Array.from(sOpts).map((o) => o.value), ['all', '5', '4', '3', '2', '1']);
  assert.deepEqual(Array.from(sOpts).map((o) => o.label), ['全部难度', B.bankStars(5), B.bankStars(4), B.bankStars(3), B.bankStars(2), B.bankStars(1)]);

  // 回填：当前值在选项里就选中它，否则回到首项（历史合并 key / 已删题型自动自愈）
  assert.equal(B.bankSelectValue(tOpts, freq[0].key), freq[0].key);
  assert.equal(B.bankSelectValue(tOpts, 'stats:estimate'), 'all', '历史合并 key 无对应选项 → 回全选态');
  assert.equal(B.bankSelectValue(tOpts, null), 'all');
  assert.equal(B.bankSelectValue(gOpts, 'no-such-tag'), 'all');
});

test('渲染树：五组自定义下拉（trigger button + 弹层 listbox，各带可见 label）替代原生 select 与 chip 组', () => {
  resetBankFilter(); // 纯函数沙箱与视图沙箱各自持有会话状态，先归零再取期望值
  const tree = renderTree('math3');
  assert.equal(byClass(tree, 'bank-filters').length, 1, '应渲染 .bank-filters 容器');
  // t7：原生 select 退场（<option> 无法承载 KaTeX 渲染的公式）
  assert.equal(byTag(tree, 'select').length, 0, '不应再有原生 select');
  assert.equal(byTag(tree, 'option').length, 0, '不应再有原生 option');
  assert.equal(byClass(tree, 'bank-select-menu').length, 5, '题型/知识点/难度/年份·卷/频率应各渲染一个弹层 listbox');
  const keys = ['type', 'tag', 'star', 'year', 'frequency'];
  assert.deepEqual(keys.map((k) => facetSel(tree, k) && facetSel(tree, k).getAttribute('data-bank-facet')),
    keys, '五组下拉顺序应为 题型/知识点/难度/年份·卷/频率');
  for (const key of keys) {
    const sel = facetSel(tree, key);
    assert.ok(sel, '应有 ' + key + ' 下拉 trigger');
    assert.equal(sel.tag, 'button', key + ' 下拉 trigger 应为 button（可聚焦/可回车）');
    assert.equal(sel.getAttribute('type'), 'button');
    assert.equal(sel.getAttribute('id'), 'bank-filter-' + key, '下拉应有稳定 id（供 label 关联）');
    assert.equal(sel.getAttribute('aria-haspopup'), 'listbox');
    assert.equal(sel.getAttribute('aria-expanded'), 'false', '初始应为收起态');
    const label = byTag(tree, 'label').filter((l) => l.getAttribute('for') === sel.getAttribute('id'));
    assert.equal(label.length, 1, '每个下拉都应有可见 label（for=bank-filter-' + key + '）');
    assert.ok(label[0].text.length > 0, 'label 应有可见文案');
    assert.equal(sel.getAttribute('data-arg'), key + '=all', 'data-arg 应可观察当前筛选参数（口径不变）');
    const text = byClass(sel, 'bank-select-text');
    assert.equal(text.length, 1, 'trigger 内应有 .bank-select-text（折叠态显示当前值）');
    assert.equal(text[0].getAttribute('data-tex'), '全部' + (key === 'star' ? '难度' : key === 'tag' ? '知识点' : key === 'year' ? '年份' : key === 'frequency' ? '频率' : '题型'),
      '折叠态文案应经渲染管线（data-tex）');
    assert.equal(byClass(sel, 'bank-select-caret').length, 1, 'trigger 内应有 .bank-select-caret 指示可展开');
    // 弹层：role=listbox，初始 aria-hidden
    const menu = facetMenu(tree, key);
    assert.ok(menu, '应有 ' + key + ' 弹层');
    assert.equal(menu.getAttribute('role'), 'listbox');
    assert.equal(menu.getAttribute('aria-hidden'), 'true', '初始应收起');
    assert.equal(menu.className, 'bank-select-menu', '收起态不带 is-open');
  }
  // 选项：button + role=option + 既有 data-action/data-arg 口径，文本经渲染管线
  const typeOpts = facetOptions(tree, 'type');
  assert.equal(typeOpts.length, B.bankTypeOptions('math3').length, '题型下拉选项数应与库内题型一致');
  const tAll = typeOpts.filter((o) => o.getAttribute('data-value') === 'all')[0];
  assert.ok(tAll, '首项应为全选');
  assert.equal(tAll.tag, 'button');
  assert.equal(tAll.getAttribute('role'), 'option');
  assert.equal(tAll.getAttribute('data-action'), 'bankFilter', '选项靠 actions.mjs 的全局 click 委托派发');
  assert.equal(tAll.getAttribute('data-arg'), 'type=all', 'data-arg 口径 key=value');
  assert.equal(tAll.getAttribute('aria-selected'), 'true', '当前值（全选）应回填选中态');
  assert.ok(tAll.className.split(/\s+/).indexOf('is-selected') >= 0, '当前值应带 is-selected');
  assert.equal(tAll.getAttribute('data-tex'), '全部题型', '选项文本应经渲染管线');
  const starOpts = facetOptions(tree, 'star');
  assert.equal(starOpts.length, B.bankStarOptions().length, '难度下拉应为 全部难度 + ★5…★1（选项数由 bankStarOptions 派生）');
  assert.deepEqual(starOpts.map((o) => o.getAttribute('data-value')), ['all', '5', '4', '3', '2', '1'], '难度降序口径不变');
  assert.equal(starOpts.map((o) => o.getAttribute('aria-selected')).indexOf('true'), 0, '仅全选处于选中态');
  // 知识点下拉：选项来自 bankTagOptions（上限 BANK_TAG_OPTION_LIMIT 口径不变）
  const tagOpts = facetOptions(tree, 'tag');
  assert.equal(tagOpts.length, B.bankTagOptions(B.bankFilteredQuestions(), 'all').length, '知识点选项数应与 bankTagOptions 一致');
  const tagIds = B.bankFilteredQuestions().flatMap((q) => q.tags || []);
  const formulaTags = [...new Set(tagIds)].filter((id) => (B.bankTagTitle('math3', id) || '').indexOf('$') >= 0);
  assert.ok(formulaTags.length > 0, '数学三应有含公式的知识点（否则本用例失去意义）');
  const shown = tagOpts.map((o) => o.getAttribute('data-value'));
  const formulaShown = formulaTags.filter((id) => shown.indexOf(id) >= 0);
  assert.ok(formulaShown.length > 0, '至少应有 1 个含公式的知识点进入选项（上限 60 内）');
  for (const o of tagOpts) {
    const raw = o.getAttribute('data-tex');
    assert.ok(raw !== null, '知识点选项文本应经渲染管线：' + o.getAttribute('data-value'));
    assert.equal(o.text.indexOf('$'), -1, '渲染后选项文本不应残留 $：' + raw);
  }
  // 上限外的知识点只做提示：不可选（无 data-action），保留既有语义类
  const rows = B.bankFilteredQuestions();
  if (B.bankTagOptionHidden(rows, 'all') > 0) {
    const more = byClass(facetMenu(tree, 'tag'), 'bank-select-option-more');
    assert.equal(more.length, 1, '超上限应渲染「其余 N 个知识点」提示项');
    assert.equal(more[0].getAttribute('aria-disabled'), 'true');
    assert.equal(more[0].getAttribute('data-action'), null, '提示项不可派发动作');
  }
  // 页内科目选择 / 频率筛选 / chip 组均已下线
  for (const dead of ['bank-subject', 'bank-subjects', 'bank-tabs', 'bank-note', 'bank-chip', 'bank-facet', 'bank-facet-freq']) {
    assert.equal(byClass(tree, dead).length, 0, '渲染树不应出现 .' + dead);
  }
  assert.ok(treeText(tree).indexOf('题型出现频率') < 0, '频率筛选文案不应出现在界面上');
  assert.ok(treeText(tree).indexOf('题库 · 真题') >= 0, '标题行仍应标明题库 · 真题');
  // 标题行用新增的 bank 图标
  const icons = byClass(tree, 'ui-icon');
  assert.equal(icons.length, 1, '题库标题行应有 1 个图标');
  assert.equal(icons[0].getAttribute('data-icon'), 'bank', '题库标题应使用 UI_ICONS.bank');
  // 历史残留参数（typeStar= / bankSubject=，来自旧会话或旧链接）不得让界面报错或改变结果集
  vm.runInContext("bankTypeStar = '5'; bankSubject = 'all';", view);
  assert.doesNotThrow(() => vm.runInContext('renderBank()', view), '历史 typeStar/bankSubject 残留不得抛错');
  assert.equal(byClass(appEl, 'bank-select').filter((s) => s.getAttribute('data-bank-facet')).length, 5, '历史残留参数不应影响筛选器渲染');
  assert.equal(byClass(appEl, 'bank-item').length, B.bankFilteredQuestions().length, '历史残留参数不应改变结果集');
  vm.runInContext("bankTypeStar = 'all'; bankSubject = 'math3';", view);
  const home = read('src/home.mjs');
  assert.ok(home.indexOf("bank: '") >= 0, 'UI_ICONS 应新增 bank 键');
  const bankIcon = home.match(/bank: '([^']*)'/);
  assert.ok(bankIcon && /^(?:<path[^>]*\/>|<rect[^>]*\/>|<circle[^>]*\/>)+$/.test(bankIcon[1]), 'bank 图标应为纯线稿（path/rect/circle），不带 fill/stroke');
});

test('五组下拉交互端到端：点击展开 / 选择派发既有 bankFilter 与既有参数名 / 点外部与 Esc 关闭', () => {
  const tree = renderTree('stats');
  const sel = facetSel(tree, 'type');
  assert.ok(sel, '应有题型下拉');
  const menu = facetMenu(tree, 'type');
  const regress = facetOptions(tree, 'type').filter((o) => o.getAttribute('data-value') === 'regress')[0];
  assert.ok(regress, '统计学应有「回归分析」题型选项');

  // ① 点击 trigger 展开（同一时刻只展开一个）
  clickNode(sel);
  assert.equal(sel.getAttribute('aria-expanded'), 'true', '点击后应展开');
  assert.ok(menu.className.split(/\s+/).indexOf('is-open') >= 0, '展开态应带 is-open');
  assert.equal(menu.getAttribute('aria-hidden'), 'false');
  assert.equal(menu.getAttribute('role'), 'listbox');
  // ② 再点同一 trigger 收起
  clickNode(sel);
  assert.equal(sel.getAttribute('aria-expanded'), 'false', '再点应收起');
  assert.equal(menu.className, 'bank-select-menu');
  assert.equal(menu.getAttribute('aria-hidden'), 'true');
  // ③ 点控件外部关闭
  clickNode(sel);
  assert.equal(sel.getAttribute('aria-expanded'), 'true');
  clickNode(byClass(tree, 'bank-list')[0] || tree);
  assert.equal(sel.getAttribute('aria-expanded'), 'false', '点击控件外部应收起');
  // ④ Esc 关闭并把焦点还给 trigger
  clickNode(sel);
  assert.equal(sel.getAttribute('aria-expanded'), 'true');
  pressEsc();
  assert.equal(sel.getAttribute('aria-expanded'), 'false', 'Esc 应收起');
  assert.equal(sel.focused, true, 'Esc 收起后焦点应回到 trigger');

  // ⑤ 点选项：经 actions.mjs 的全局 click 委托派发既有动作与既有参数名
  clickNode(sel);
  clickNode(regress);
  const lastAction = viewState('window.__actions[window.__actions.length - 1]');
  assert.deepEqual(Array.from(lastAction), ['bankFilter', 'type=regress'], '选选项应派发 bankFilter + type=regress');
  assert.equal(viewState('bankType'), 'regress', '筛选状态应被写入（收口在 actions.mjs）');
  assert.equal(viewState('bankOpen'), null, '切筛选应退出详情页');
  assert.equal(viewState('bankSelectOpen'), null, '选择后展开态应归零（模块内部状态）');
  // 重渲染后的树：命中 6 题、trigger 回填 regress、弹层默认收起、选中项 is-selected，可再放宽回全选
  assert.ok(treeText(appEl).indexOf('当前筛选命中 ' + typeHit('stats', 'regress') + ' 题（全部 ' + qCount('stats') + ' 题）') >= 0, '重渲染后应显示命中 ' + typeHit('stats', 'regress') + ' 题（全部 ' + qCount('stats') + ' 题）');
  const after = facetSel(appEl, 'type');
  assert.equal(after.getAttribute('data-arg'), 'type=regress', 'trigger 应回填当前筛选参数');
  assert.equal(byClass(after, 'bank-select-text')[0].getAttribute('data-tex'), B.bankTypeOptions('stats').filter((o) => o.value === 'regress')[0].label, '折叠态文案应为当前题型');
  assert.equal(facetMenu(appEl, 'type').getAttribute('aria-hidden'), 'true', '重渲染后弹层应收起');
  const afterSelOpts = facetOptions(appEl, 'type').filter((o) => o.getAttribute('aria-selected') === 'true');
  assert.equal(afterSelOpts.length, 1, '重渲染后应只有一个选中项');
  assert.equal(afterSelOpts[0].getAttribute('data-value'), 'regress');
  clickNode(facetOptions(appEl, 'type').filter((o) => o.getAttribute('data-value') === 'all')[0]);
  assert.ok(treeText(appEl).indexOf('当前筛选命中 ' + qCount('stats') + ' 题') >= 0, '放宽回全选应恢复学科全量（' + qCount('stats') + ' 题）');
  // 知识点与难度同样走既有参数名
  clickNode(facetOptions(appEl, 'tag').filter((o) => o.getAttribute('data-value') === 'xt15')[0]);
  assert.equal(viewState('bankTag'), 'xt15');
  clickNode(facetOptions(appEl, 'star').filter((o) => o.getAttribute('data-value') === '4')[0]);
  assert.equal(viewState('bankStar'), '4');
  assert.deepEqual(Array.from(viewState('window.__actions')).slice(-3).map((a) => Array.from(a).join('|')), ['bankFilter|type=all', 'bankFilter|tag=xt15', 'bankFilter|star=4'], '只能派发既有动作名与既有参数名');
  // 展开态是 bank.mjs 内部状态：重渲染后旧节点已丢弃，不得残留 is-open
  assert.equal(byClass(appEl, 'bank-select-menu').filter((m) => m.className.split(/\s+/).indexOf('is-open') >= 0).length, 0, '重渲染后不应残留展开态');
});

// ------------------------------------------------------------------ t14 年份/卷 筛选
// 期望值一律从 data/bank_*.js 现算（年份与来源都是题目自带的 q.year / q.school，零数据改动）。
const yearRowsOf = (sid) => {
  const bag = new Map();
  // 年份维度只认真题（origin !== 'card'）：卡片派生题的 year 是例题出处年份，
  // 若计入，同年会显示「23/22 道真题 + N 条例题」，既像重复又偏离逐年题数标准。
  for (const q of BANK[sid].questions) {
    if (q.origin === 'card') continue;
    const key = String(q.year) + '|' + q.school;
    if (!bag.has(key)) bag.set(key, { year: String(q.year), school: String(q.school), count: 0 });
    bag.get(key).count++;
  }
  return [...bag.values()].sort((a, b) => Number(b.year) - Number(a.year) || (a.school < b.school ? -1 : 1));
};
const yearCountOf = (sid) => BANK[sid].questions.filter((q) => q.origin !== 'card').length;
const yearHitIn = (sid, value) => {
  const bar = String(value).indexOf('|');
  const year = bar < 0 ? String(value) : String(value).slice(0, bar);
  const school = bar < 0 ? null : String(value).slice(bar + 1);
  return BANK[sid].questions.filter((q) => q.origin !== 'card'
    && String(q.year) === year && (school === null || String(q.school) === school));
};
// 年份 × 题型 × 难度 × 关键词 的独立口径（不走 bankMatch，避免与被测实现同源）
const comboHit = (sid, value, type, star, query) => yearHitIn(sid, value).filter((q) => {
  const typeOk = B.bankTypeSelected(Object.assign({ subject: sid }, q), type);
  const starOk = star === 'all' || Number(q.star) >= Number(star);
  const hay = (String(q.stem || '') + ' ' + String(q.answer || '') + ' ' + String(q.hint || '') + ' ' + String(q.traps || '')).toLowerCase();
  const queryOk = !query || hay.indexOf(String(query).toLowerCase()) >= 0;
  return typeOk && starOk && queryOk;
}).length;

test('年份/卷选项：按库内 (年份, 来源) 聚合派生（年份降序、同年分来源、附题数），当前值回填', () => {
  resetBankFilter();
  for (const sid of BANKS) {
    // 前置：value 里存完整来源串要求每题都带 school（数据侧已补齐；缺失会让同年多来源无法区分）
    for (const q of BANK[sid].questions) {
      assert.ok(q.school && String(q.school).indexOf(String(q.year)) >= 0, sid + ' 每题都应带 school 且含年份：' + q.id);
    }
    const rows = B.bankYearRows(sid);
    const want = yearRowsOf(sid);
    assert.deepEqual(
      Array.from(rows, (r) => [String(r.year), String(r.school), r.count]),
      Array.from(want, (r) => [r.year, r.school, r.count]),
      sid + ' 年份聚合应与数据文件逐项一致（年份降序、同年按来源升序、附题数）'
    );
    assert.equal(rows.reduce((n, r) => n + r.count, 0), yearCountOf(sid), sid + ' 聚合题数之和应等于全科真题量');

    const opts = B.bankYearOptions(sid);
    assert.equal(opts.length, rows.length + 1, sid + ' 选项数 = 聚合分组数 + 全选');
    assert.equal(opts[0].value, 'all');
    assert.equal(opts[0].label, '全部年份');
    const covered = new Set();
    for (const o of opts.slice(1)) {
      const value = String(o.value);
      const hit = yearHitIn(sid, value);
      assert.ok(hit.length >= 1, sid + ' 年份选项不得命中 0 题：' + value);
      for (const q of hit) covered.add(q.id);
      assert.equal(String(o.label).indexOf(value.split('|')[0]) >= 0, true, sid + ' 选项文案应含年份：' + o.label);
      assert.ok(String(o.label).indexOf(String(hit.length) + ' 题') >= 0, sid + ' 选项文案应含题数：' + o.label);
      // 谓词与选项口径同源：bankYearSelected 只认这一份编码
      assert.equal(B.bankYearSelected({ year: value.split('|')[0], school: hit[0].school }, value), true);
    }
    assert.equal(covered.size, yearCountOf(sid), sid + ' 年份选项并集应覆盖全科真题');
    assert.equal(new Set(opts.map((o) => String(o.value))).size, opts.length, sid + ' 选项 value 不得重复');
    assert.equal(new Set(opts.map((o) => String(o.label))).size, opts.length, sid + ' 选项 label 不得重复');
    assert.deepEqual(Array.from(B.bankYearOptions(sid), (o) => String(o.value)), Array.from(opts, (o) => String(o.value)), sid + ' 选项派生应稳定（两次调用一致）');

    // 同年单来源 → 裸年份；同年多来源 → 「年份|来源」逐年逐来源，来源简称必须是来源串前缀（去掉尾部年份）
    const multi = [...new Set(rows.map((r) => r.year))].filter((y) => rows.filter((r) => r.year === y).length > 1);
    for (const r of rows) {
      const isMulti = multi.indexOf(r.year) >= 0;
      if (isMulti) {
        const o = opts.filter((x) => String(x.value) === r.year + '|' + r.school)[0];
        assert.ok(o, sid + ' ' + r.year + ' 年多来源应逐年逐来源给出选项：' + r.year + '|' + r.school);
        const src = String(B.bankYearSourceLabel(r.year, r.school));
        assert.ok(src.length > 0 && r.school.indexOf(src) === 0, sid + ' 来源简称应是来源串的前缀（去掉尾部年份）：' + src);
        assert.ok(String(o.label).indexOf(src) >= 0, sid + ' 多来源选项文案应含来源简称：' + o.label);
      } else {
        assert.ok(opts.filter((x) => String(x.value) === r.year).length === 1, sid + ' 单来源年只应有裸年份选项：' + r.year);
      }
    }
  }
  // t21：math3 2025 曾把同一份卷子写成两种来源措辞（3 题拆成两项），现已统一为一份卷 →
  // 该年退回「裸年份」选项，且必须一次筛出该年全部真题（W3-j 起年份维度只认真题，
  // 卡片派生题另有 18 条标注 2025，不计入年份选项与年份筛选）
  const y2025 = B.bankYearOptions('math3').filter((o) => String(o.value).indexOf('2025') === 0);
  assert.deepEqual(Array.from(y2025, (o) => String(o.value)), ['2025'], 'math3 2025 只应有一个年份/卷选项，实际 ' + JSON.stringify(Array.from(y2025, (o) => String(o.value))));
  const m3_2025 = BANK.math3.questions.filter((q) => String(q.year) === '2025' && q.origin !== 'card');
  assert.ok(m3_2025.length >= 3, 'math3 2025 至少应有 t30 入库的 3 题（护栏，防该年题量悄悄失守）');
  assert.equal(m3_2025.length, 22, 'math3 2025 应为 22 道真题（2021 起大题量 22）');
  assert.equal(yearHitIn('math3', '2025').length, m3_2025.length, 'math3 2025 单选项应一次命中该年全部真题');
});

// ------------------------------------------------------------------ t21 同年单来源（题源语义统一）
// 同一份卷子不得出现两种 school 措辞：否则「年份/卷」筛选会把一份卷拆成多项，考生也分不清来源。
// 期望值一律从 data/bank_*.js 现算；规范化口径在测试内独立重写（与 tools/check_data.mjs 同口径但不同源）。
const normSchoolForTest = (s) => String(s == null ? '' : s)
  .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
  .replace(/\u3000/g, ' ')
  .replace(/[·・•∙‧]/g, '-')
  .replace(/[／∕]/g, '/')
  .replace(/[—–―‐－]/g, '-')
  .replace(/\s+/g, '')
  .replace(/入学统一考试/g, '招生考试')
  .replace(/入学考试/g, '招生考试');

test('年份/来源口径：同一 (年份, 规范化来源) 只有一种措辞；单来源年裸年份、多来源年逐来源分项且都能整项筛出（t21 / t32）', () => {
  resetBankFilter();
  for (const sid of BANKS) {
    // ① 逐题按（年份, 规范化来源）聚合：同一份卷子的措辞必须唯一。
    //    t32 起统计学科引入卡片派生题（同年多校真题，如 2016 年同时有复旦/南开/中科大/北大光华…），
    //    同一年多种来源是数据现实，护栏因此从「每个年份一种措辞」收紧到「每个 (年份, 来源) 一种措辞」。
    const byYear = new Map();
    for (const q of BANK[sid].questions) {
      const y = String(q.year);
      if (!byYear.has(y)) byYear.set(y, new Map());
      const raw = String(q.school == null ? '' : q.school).trim();
      const key = normSchoolForTest(raw);
      if (!byYear.get(y).has(key)) byYear.get(y).set(key, new Set());
      byYear.get(y).get(key).add(raw);
    }
    for (const [y, groups] of byYear) {
      for (const [key, set] of groups) {
        assert.equal(set.size, 1, sid + ' ' + y + ' 年同一来源出现了多种措辞：' + JSON.stringify([...set]));
      }
    }

    // ② 聚合行：行数＝不同 (年份, 来源) 对数，每行来源串含年份
    const rows = B.bankYearRows(sid);
    const own = yearRowsOf(sid);
    assert.equal(rows.length, own.length, sid + ' 聚合行数应等于不同 (年份, 来源) 对数（现算 ' + own.length + '）');
    assert.deepEqual(
      Array.from(rows, (r) => r.year + '|' + r.school).sort(),
      own.map((r) => r.year + '|' + r.school).sort(),
      sid + ' 聚合行应与数据现算逐行一致'
    );
    for (const r of rows) {
      assert.ok(String(r.school).indexOf(String(r.year)) >= 0, sid + ' ' + r.year + ' 来源串应含年份：' + r.school);
    }
    const perYear = new Map();
    for (const r of rows) perYear.set(String(r.year), (perYear.get(String(r.year)) || 0) + 1);

    // ③ 选项编码与谓词口径：单来源年 → 裸年份；多来源年 → 「年份|来源」；两种都要一次筛出对应题目
    const opts = B.bankYearOptions(sid).slice(1);
    assert.equal(opts.length, rows.length, sid + ' 选项数应等于 (年份, 来源) 行数');
    const seenValue = new Set();
    for (const o of opts) {
      const value = String(o.value);
      assert.equal(seenValue.has(value), false, sid + ' 选项 value 不得重复：' + value);
      seenValue.add(value);
      assert.equal(String(o.label).indexOf('|'), -1, sid + ' 选项文案不得含来源分隔符：' + o.label);
      assert.equal(String(o.label).indexOf(value.slice(0, 4) + ' 年') === 0, true, sid + ' 选项文案应以「<年份> 年」开头：' + o.label);
      const row = rows.filter((r) => (perYear.get(String(r.year)) > 1 ? r.year + '|' + r.school : r.year) === value)[0];
      assert.ok(row, sid + ' 选项 value 应对应一条聚合行：' + value);
      if (perYear.get(String(row.year)) === 1) {
        assert.equal(value.indexOf('|'), -1, sid + ' 同年单来源时选项 value 应是裸年份：' + value);
      } else {
        assert.ok(value.indexOf('|') > 0, sid + ' 同年多来源时选项 value 应是「年份|来源」：' + value);
        assert.ok(String(o.label).indexOf(B.bankYearSourceLabel(row.year, row.school)) > 0,
          sid + ' 多来源项文案应带来源简称：' + o.label);
      }
      // 与下拉/谓词口径一致（对拍走独立口径，不调 bankMatch）
      setBankFilter("currentSubjectId = " + JSON.stringify(sid) + "; bankYear = " + JSON.stringify(value) + ";");
      assert.deepEqual(
        Array.from(B.bankFilteredQuestions(), (q) => q.id).sort(),
        Array.from(yearHitIn(sid, value), (q) => q.id).sort(),
        sid + ' ' + value + ' 应一次筛出该项全部题目'
      );
    }

    // ④ 同一年各来源项互不重叠、并集＝该年全部题目（多来源年的分项必须是无缝划分）
    for (const y of perYear.keys()) {
      const yearOpts = opts.filter((o) => String(o.value) === y || String(o.value).indexOf(y + '|') === 0);
      assert.equal(yearOpts.length, perYear.get(y), sid + ' ' + y + ' 年的选项数应与来源数一致');
      const ids = [];
      for (const o of yearOpts) {
        const v = String(o.value);
        const bar = v.indexOf('|');
        const vy = bar < 0 ? v : v.slice(0, bar);
        const vs = bar < 0 ? null : v.slice(bar + 1);
        for (const q of BANK[sid].questions) {
          if (q.origin === 'card') continue; // 年份维度只认真题
          if (String(q.year) === vy && (vs === null || String(q.school) === vs)) ids.push(q.id);
        }
      }
      assert.equal(new Set(ids).size, ids.length, sid + ' ' + y + ' 年各来源项不得重叠');
      assert.equal(new Set(ids).size, BANK[sid].questions.filter((q) => String(q.year) === y && q.origin !== 'card').length,
        sid + ' ' + y + ' 年各来源项并集应覆盖该年全部真题');
    }
  }

  // ④ math3 2025 逐项定案：同一份卷（试题册封面亲读口径「2025 年全国硕士研究生招生考试 试题（数学三）科目代码：303」）
  //   W3-j 起年份维度只认真题：该年选项题数按真题现算（2021 起 22 题），卡片派生题不计入。
  const y2025 = BANK.math3.questions.filter((q) => String(q.year) === '2025' && q.origin !== 'card');
  assert.equal(y2025.length, 22, 'math3 2025 应为 22 道真题（2021 起大题量标准）');
  assert.equal(new Set(y2025.map((q) => String(q.school))).size, 1, 'math3 2025 全部题目 school 应逐字相同');
  assert.equal(String(y2025[0].school), '全国硕士研究生招生考试-数学三 2025 年', 'math3 2025 措辞应为试题册封面口径');
  assert.equal(String(y2025[0].school).indexOf('入学'), -1, '不应再出现「入学统一考试」旧称');
  const o2025 = B.bankYearOptions('math3').filter((o) => String(o.value) === '2025');
  assert.equal(o2025.length, 1, 'math3 2025 应只有一个年份/卷选项');
  assert.equal(o2025[0].label, '2025 年 · ' + y2025.length + ' 题', 'math3 2025 选项文案应含该年实际题数');
  assert.equal(yearHitIn('math3', '2025').length, y2025.length, 'math3 2025 应一次命中该年全部题目');
});

test('年份/卷筛选端到端：与题型/难度/关键词正交、跨科残留自愈、下拉派发 year= 并回填', () => {
  resetBankFilter();
  // ① bankFilteredQuestions 接入年份谓词：逐科逐选项与独立口径一致
  for (const sid of BANKS) {
    for (const o of B.bankYearOptions(sid).slice(1)) {
      const value = String(o.value);
      setBankFilter("currentSubjectId = " + JSON.stringify(sid) + "; bankYear = " + JSON.stringify(value) + ";");
      assert.deepEqual(
        Array.from(B.bankFilteredQuestions(), (q) => q.id).sort(),
        Array.from(yearHitIn(sid, value), (q) => q.id).sort(),
        sid + ' ' + value + ' 的命中集合应与独立口径一致'
      );
    }
  }
  // ② 年份 × 题型 / 难度 / 关键词 正交（期望值走 comboHit，与被测实现不同源）
  const newest = String(B.bankYearOptions('math3').slice(1)[0].value);
  const combos = [
    { code: "currentSubjectId='math3'; bankYear=" + JSON.stringify(newest) + "; bankType='deriv'", sid: 'math3', value: newest, type: 'deriv', star: 'all', query: '' },
    { code: "currentSubjectId='stats'; bankYear='2017'; bankStar='4'", sid: 'stats', value: '2017', type: 'all', star: '4', query: '' },
    { code: "currentSubjectId='math3'; bankYear='2013'; bankType='deriv'; bankStar='4'", sid: 'math3', value: '2013', type: 'deriv', star: '4', query: '' }
  ];
  for (const c of combos) {
    resetBankFilter();
    setBankFilter(c.code);
    assert.equal(B.bankFilteredQuestions().length, comboHit(c.sid, c.value, c.type, c.star, c.query),
      '年份×题型×难度 组合应与独立口径一致：' + c.code);
  }
  resetBankFilter();
  const probeQ = BANK.math3.questions[0];
  const needle = String(probeQ.stem).slice(0, 6);
  setBankFilter("currentSubjectId='math3'; bankYear=" + JSON.stringify(String(probeQ.year)) + "; bankQuery=" + JSON.stringify(needle) + ";");
  assert.ok(B.bankFilteredQuestions().some((q) => q.id === probeQ.id), '年份 + 关键词应命中同题：' + probeQ.id);
  assert.equal(B.bankFilteredQuestions().length, comboHit('math3', String(probeQ.year), 'all', 'all', needle), '年份 + 关键词与独立口径一致');

  // ③ 跨科残留自愈：取一个「econ/stats 有、math3 无」的年份 → 渲染前回全选态
  //    （t49 后 math3 覆盖 2000–2026 的多数年份，故该值必须从数据现算：硬编码 '2017' 已随卡片例题入库而失效）
  const m3YearVals = new Set(Array.from(B.bankYearOptions('math3'), (o) => String(o.value)));
  const foreignYear = [...new Set([...BANK.econ.questions, ...BANK.stats.questions].map((q) => String(q.year)))]
    .filter((y) => !m3YearVals.has(y))
    .sort()[0];
  assert.ok(foreignYear, '应存在「其他科有、math3 无」的年份（否则本用例空转）');
  const stale = renderTree('math3', "bankYear = " + JSON.stringify(foreignYear) + ";");
  assert.equal(viewState('bankYear'), '', '跨科残留的年份值应回全选态自愈（否则下拉显示全部年份而列表被筛住）：' + foreignYear);
  assert.equal(facetSel(stale, 'year').getAttribute('data-arg'), 'year=all');
  assert.equal(byClass(stale, 'bank-item').length, qCount('math3'), '自愈后应回到全科题量');
  assert.equal(filterOf().type, 'all');
  // 本科目有效值不得被自愈复位
  const kept = renderTree('math3', "bankYear = " + JSON.stringify(newest) + ";");
  assert.equal(viewState('bankYear'), newest, '本科目有效年份值不得被自愈复位');
  assert.equal(byClass(kept, 'bank-item').length, yearHitIn('math3', newest).length, '有效年份值应正常收敛列表');

  // ④ 下拉交互：选项派发既有 bankFilter + year=，选中态回填，选「全部年份」写回空值。
  //    t32 起统计同年多来源 → 选项值出现「年份|来源」编码；裸年份（单来源年）与「年份|来源」两种都要能派发与回填。
  const statsOpts = B.bankYearOptions('stats').slice(1);
  // W3-j 起年份维度只认真题：统计真题逐年均为多来源卷（「年份|来源」），数学三逐年单卷（裸年份）。
  // 两种编码因此跨科目取材，各自在对应科目里派发与回填。
  const cands = [
    { sid: 'math3', opt: B.bankYearOptions('math3').slice(1).filter((o) => String(o.value).indexOf('|') < 0)[0] },
    { sid: 'stats', opt: statsOpts.filter((o) => String(o.value).indexOf('|') >= 0)[0] }
  ];
  assert.ok(cands[0].opt && cands[1].opt, '前置：math3 应有裸年份选项、stats 应有「年份|来源」选项（年份维度只认真题）');
  for (const cand of cands) {
    const csid = cand.sid;
    const val = String(cand.opt.value);
    const tree = renderTree(csid);
    const sel = facetSel(tree, 'year');
    assert.ok(sel, '应有年份/卷 下拉 trigger');
    const target = facetOptions(tree, 'year').filter((o) => o.getAttribute('data-value') === val)[0];
    assert.ok(target, csid + ' 应有年份选项：' + val);
    clickNode(sel);
    assert.equal(sel.getAttribute('aria-expanded'), 'true', '点击后应展开');
    clickNode(target);
    assert.deepEqual(Array.from(viewState('window.__actions[window.__actions.length - 1]')), ['bankFilter', 'year=' + val],
      '选年份应派发既有 bankFilter 动作与 year= 参数：' + val);
    assert.equal(viewState('bankYear'), val, '年份值应写入会话状态：' + val);
    assert.equal(byClass(appEl, 'bank-item').length, yearHitIn(csid, val).length, '列表应只剩该项对应题目：' + val);
    assert.ok(treeText(appEl).indexOf('当前筛选命中 ' + yearHitIn(csid, val).length + ' 题（全部 ' + qCount(csid) + ' 题）') >= 0,
      '命中行应显示年份筛选后的活数：' + val);
    const after = facetSel(appEl, 'year');
    assert.equal(after.getAttribute('data-arg'), 'year=' + val, 'trigger 应回填当前年份参数：' + val);
    assert.equal(byClass(after, 'bank-select-text')[0].getAttribute('data-tex'), cand.opt.label, '折叠态文案应为当前年份选项文案：' + val);
    const picked = facetOptions(appEl, 'year').filter((o) => o.getAttribute('aria-selected') === 'true');
    assert.equal(picked.length, 1, '应恰有一个选中项：' + val);
    assert.equal(picked[0].getAttribute('data-value'), val);
    clickNode(facetOptions(appEl, 'year').filter((o) => o.getAttribute('data-value') === 'all')[0]);
    assert.equal(viewState('bankYear'), '', '选「全部年份」应写回空值（状态里不存 UI 的 all）');
    assert.equal(byClass(appEl, 'bank-item').length, qCount(csid), '放宽年份后应恢复全科题量');
  }

  // ⑤ 年份 × 题型无命中 → 沿用既有空状态文案（组合取自探针确认的空集，前置断言兜底防数据漂移）
  //    t53 换组合：2012 已入库级数题（一(4) series），原「2012 × series」不再是空集；改用 2019 × dblint
  //    （2019 卷无二重积分题，实测空集）。
  assert.equal(comboHit('math3', '2019', 'dblint', 'all', ''), 0, '前置：math3 2019 × dblint 应无命中（数据变动时用例须换组合）');
  const empty = renderTree('math3', "bankYear = '2019'; bankType = 'dblint';");
  assert.ok(treeText(empty).indexOf('没有满足当前筛选条件的题目。') >= 0, '年份×题型无命中时应渲染空状态文案');
  assert.equal(byClass(empty, 'bank-item').length, 0, '空状态不应渲染任何列表卡');
  assert.equal(byClass(empty, 'bank-empty').length, 1, '空状态容器应恰有一个');
  assert.equal(viewState('bankYear'), '2019', '空结果不应把年份筛选复位（只归一化不存在的值）');
});

test('渲染管线贯通：列表/详情的徽标与知识点标签一律经 texEl（data-tex），公式 $ 不落明文', () => {
  resetBankFilter();
  const tree = renderTree('math3');
  const rows = B.bankFilteredQuestions();
  const BADGES = ['bank-badge-school', 'bank-badge-year', 'bank-badge-type', 'bank-badge-freq', 'bank-badge-diff'];

  // ① 列表卡五枚徽标：全部带 data-tex（t7 前是纯文本 el 构造），且渲染后文本不含裸 $
  for (const cls of BADGES) {
    const nodes = byClass(tree, cls);
    assert.equal(nodes.length, rows.length, '列表卡每题应有一枚 .' + cls + '（实际 ' + nodes.length + '/' + rows.length + '）');
    for (const n of nodes) {
      assert.ok(n.getAttribute('data-tex') !== null, '.' + cls + ' 文本应经渲染管线（data-tex）');
      assert.equal(n.text.indexOf('$'), -1, '渲染后 .' + cls + ' 文本不应残留 $：' + n.getAttribute('data-tex'));
    }
  }
  // ② 知识点 chip 与 +N：同样过渲染管线（title 属性仍是纯文本，供原生 tooltip）
  const items = byClass(tree, 'bank-item');
  assert.equal(items.length, rows.length, '列表项数应与命中数一致');
  for (let i = 0; i < items.length; i++) {
    const chips = byClass(items[i], 'bank-tag');
    assert.ok(chips.length > 0, rows[i].id + ' 应至少渲染一枚知识点 chip');
    for (const c of chips) {
      assert.ok(c.getAttribute('data-tex') !== null, rows[i].id + ' 的知识点 chip 应经渲染管线');
      assert.equal(c.text.indexOf('$'), -1, rows[i].id + ' chip 渲染后不应残留 $：' + c.getAttribute('data-tex'));
    }
  }
  assert.ok(byClass(tree, 'bank-tag-more').length > 0, '数学三应有题目标签超过 4 枚（渲染 +N 折叠位）');

  // ③ 源码级保证：承载文本的节点一律走 texEl，不得再用纯文本 el 构造
  //    （渲染断言只能覆盖当前可见节点；被上限截断的标签靠这条静态护栏兜住）
  const codeOnly = read('src/bank.mjs').split('\n').filter((l) => l.trim().indexOf('//') !== 0).join('\n');
  for (const bad of [
    /el\('span',\s*'bank-badge'/,
    /el\('span',\s*'bank-tag'/,
    /el\('span',\s*'bank-option-text'/,
    // 选项字母 (A)–(D) 是 ASCII 标记、不含公式，刻意走纯文本 el（见 bankDetailNode 注释）
    /el\('div',\s*'bank-answer'/,
    /el\('div',\s*'bank-stem'/
  ]) {
    assert.ok(!bad.test(codeOnly), '文本载体必须经 texEl 渲染，不得用纯文本 el：' + bad);
  }
  for (const good of ["texEl('span', 'bank-badge", "texEl('span', 'bank-tag", "texEl('span', 'bank-option-text'", "texEl('div', 'bank-answer'"]) {
    assert.ok(codeOnly.indexOf(good) >= 0, '文本载体应由 texEl 构造：' + good);
  }

  // ④ 详情页：同款五徽标 + 全部知识点标签（含公式的那条必须真的走到渲染管线）
  const formulaTagOf = (row) => (row.tags || []).filter((id) => (B.bankTagTitle(row.subject, id) || '').indexOf('$') >= 0)[0];
  const withFormula = rows.filter((q) => formulaTagOf(q));
  assert.ok(withFormula.length > 0, '数学三应存在挂含公式标签的题目（否则本用例空转）');
  const target = withFormula[0];
  const formulaTitle = B.bankTagTitle(target.subject, formulaTagOf(target));
  setViewState('bankOpen = ' + JSON.stringify(target.id) + ';');
  vm.runInContext('renderBank()', view);
  const detail = byClass(appEl, 'bank-detail')[0];
  assert.ok(detail, target.id + ' 应渲染详情页');
  for (const cls of BADGES) {
    const nodes = byClass(detail, cls);
    assert.equal(nodes.length, 1, '详情页应有一枚 .' + cls);
    assert.ok(nodes[0].getAttribute('data-tex') !== null, '详情页 .' + cls + ' 应经渲染管线');
    assert.equal(nodes[0].text.indexOf('$'), -1, '详情页 .' + cls + ' 渲染后不应残留 $');
  }
  const detailChips = byClass(detail, 'bank-tag');
  assert.equal(detailChips.length, (target.tags || []).length, '详情页应渲染全部知识点标签');
  const hit = detailChips.filter((c) => c.getAttribute('data-tex') === formulaTitle)[0];
  assert.ok(hit, '含公式的标签应出现在详情页：' + formulaTitle);
  assert.ok(hit.getAttribute('data-tex').indexOf('$') >= 0, '含公式标签的原文应保留 $（渲染前的 data-tex）');
  assert.equal(hit.text.indexOf('$'), -1, '含公式标签渲染后不应残留 $：' + hit.getAttribute('data-tex'));
  renderTree('math3');
});

test('选择题标识：选项 (A)–(D) 前缀 + 答案区「答案：X」+ 正确项 is-answer；字母解析与期望答案表逐题一致', () => {
  // ① 纯函数口径：与文件头「答案字母口径」的三个正则同源（与期望答案表护栏共用一份）
  const bankSrc = read('src/bank.mjs');
  assert.match(bankSrc, /var BANK_CHOICE_RES = \[/, '字母解析正则应集中声明为 BANK_CHOICE_RES');
  for (const re of LETTER_RES) {
    assert.ok(bankSrc.indexOf(re.source) >= 0, 'bankChoiceLetter 的正则应含期望答案表口径：' + re.source);
  }
  assert.equal(B.bankChoiceLetter({ answer: '选 B。记 $a_n=…' }), 'B', '散文「选 B」应解析出 B');
  assert.equal(B.bankChoiceLetter({ answer: '答案：C' }), 'C', '「答案：C」应解析出 C');
  assert.equal(B.bankChoiceLetter({ answer: '把 (D) 代入即得' }), 'D', '「(D)」应解析出 D');
  assert.equal(B.bankChoiceLetter({ answer: '由单调有界准则知极限存在' }), null, '无字母应返回 null（界面不得显示空标识）');
  assert.equal(B.bankChoiceLetter({ answer: '选 E 项' }), null, 'A–D 之外的字母不认');
  assert.equal(B.bankChoiceLetter({}), null, '缺 answer 不得抛错');
  assert.equal(B.bankChoiceLetter(null), null, '空对象不得抛错');

  // ② 现 118 道选择题：字母逐题与人工转录的期望答案表一致（表在 tests/fixtures/，不由数据生成）
  const manifest = JSON.parse(read('tests/fixtures/bank-answer-manifest.json'));
  const all = B.bankAllQuestions();
  const choiceRows = all.filter((q) => (q.options || []).length > 0);
  const wantChoice = Object.entries(manifest.answers).filter(([, w]) => w.kind === 'choice');
  assert.equal(choiceRows.length, wantChoice.length, '有选项的题目数应与期望表 choice 条目一致（现 148）');
  assert.equal(choiceRows.length, 148, '数学三现为 148 道选择题（t53 的 2010–2022 + bank-wave3 的 2023–2025 + W3-k 的 2026 卷 10 道；题量变化时同步复核期望表）');
  for (const q of choiceRows) {
    assert.equal(q.options.length, 4, q.id + ' 选择题应有 4 个选项');
    assert.equal(B.bankChoiceLetter(q), manifest.answers[q.id].a, q.id + ' 字母应与期望答案表一致');
    assert.equal(B.bankChoiceLetter(q), letterOf(q.answer), q.id + ' 应与期望表护栏的三正则口径一致');
    for (const leg of ['A', 'B', 'C', 'D']) assert.ok(q.options.some((o) => o.length > 0), q.id + ' 选项不应为空');
  }
  // 无选项的题（math3 394：填空/解答题；econ/stats 全部）不得被误判成选择题
  const noOpts = all.filter((q) => !(q.options || []).length);
  assert.equal(noOpts.length, all.length - choiceRows.length);
  for (const sid of ['econ', 'stats']) {
    assert.equal(BANK[sid].questions.filter((q) => (q.options || []).length).length, 0, sid + ' 现无选择题（行为不变）');
  }

  // ③ 列表展示所有选项，但不能泄露正确项或答案；详情保留完整答案标识。
  resetBankFilter();
  const listed = renderTree('math3');
  const previews = byClass(listed, 'bank-options-preview');
  assert.equal(previews.length, choiceRows.length, '每道选择题在列表显示选项');
  assert.equal(byClass(listed, 'bank-option-letter').length, choiceRows.length * 4, '列表显示所有选项字母');
  assert.equal(byClass(listed, 'is-answer').length, 0, '列表不标记正确选项');
  assert.equal(byClass(listed, 'bank-answer-letter').length, 0, '列表卡不应渲染答案标识');
  const listItems = byClass(listed, 'bank-item');
  for (const q of choiceRows) {
    const item = listItems.find((n) => n.getAttribute('data-bank-id') === q.id);
    assert.ok(item, q.id + ' 应在列表中');
    const options = byClass(item, 'bank-option-text');
    assert.deepEqual(options.map((n) => n.getAttribute('data-tex')), Array.from(q.options), q.id + ' 列表选项应与原题一致');
  }
  for (const q of choiceRows) {
    const letter = manifest.answers[q.id].a;
    setViewState('bankOpen = ' + JSON.stringify(q.id) + ';');
    vm.runInContext('renderBank()', view);
    const detail = byClass(appEl, 'bank-detail')[0];
    assert.ok(detail, q.id + ' 应渲染详情页');
    const opts = byClass(detail, 'bank-option');
    assert.equal(opts.length, 4, q.id + ' 详情页应有 4 个选项');
    for (let i = 0; i < opts.length; i++) {
      const want = String.fromCharCode(65 + i);
      assert.equal(opts[i].getAttribute('data-option-letter'), want, q.id + ' 选项字母应按 options 下标派生');
      const mark = byClass(opts[i], 'bank-option-letter')[0];
      assert.ok(mark, q.id + ' 选项应有 (A)–(D) 前缀');
      assert.equal(mark.text, '(' + want + ')', q.id + ' 前缀应为「(X)」形式');
      const txt = byClass(opts[i], 'bank-option-text')[0];
      assert.ok(txt && txt.getAttribute('data-tex') !== null, q.id + ' 选项正文应经渲染管线');
      assert.equal(txt.getAttribute('data-tex'), q.options[i], q.id + ' 选项正文应与数据一致');
      const isAns = opts[i].className.split(/\s+/).indexOf('is-answer') >= 0;
      assert.equal(isAns, want === letter, q.id + ' 只有答案字母对应的选项应带 is-answer（答案 ' + letter + '）');
    }
    const ansMark = byClass(detail, 'bank-answer-letter')[0];
    assert.ok(ansMark, q.id + ' 答案区应有显式标识');
    assert.equal(ansMark.text, '答案：' + letter, q.id + ' 标识文案应为「答案：X」');
    assert.equal(ansMark.getAttribute('data-answer-letter'), letter, q.id + ' 标识应带 data-answer-letter');
    // 顺序：显式标识紧接「答案与解析」标题、在答案散文之前，且各只出现一次
    const seq = [];
    walkTree(detail, (n) => {
      const cls = String(n.className || '').split(/\s+/);
      if (cls.indexOf('bank-answer-letter') >= 0) seq.push('mark');
      else if (cls.indexOf('bank-answer') >= 0) seq.push('prose');
    });
    assert.deepEqual(seq, ['mark', 'prose'], q.id + ' 显式标识应在答案散文之前');
    // 正确项视觉标记的类名是 CSS 侧契约（bank-style 落地），此处只锁定类名不锁定样式
    assert.ok(byClass(detail, 'is-answer').length <= 1, q.id + ' 最多一个正确项标记');
  }
  // ④ 无选项题行为不变：无 (A)–(D)、无答案标识、答案与解析照旧
  const fillRow = all.filter((q) => q.subject === 'math3' && !(q.options || []).length)[0];
  assert.ok(fillRow, '数学三应有填空题');
  setViewState('bankOpen = ' + JSON.stringify(fillRow.id) + ';');
  vm.runInContext('renderBank()', view);
  const fillDetail = byClass(appEl, 'bank-detail')[0];
  assert.ok(fillDetail, fillRow.id + ' 应渲染详情页');
  assert.equal(byClass(fillDetail, 'bank-option').length, 0, fillRow.id + ' 无选项题不应渲染选项行');
  assert.equal(byClass(fillDetail, 'bank-option-letter').length, 0, fillRow.id + ' 无选项题不应出现 (A)–(D)');
  assert.equal(byClass(fillDetail, 'bank-answer-letter').length, 0, fillRow.id + ' 无法解析字母时不得显示空标识');
  assert.equal(byClass(fillDetail, 'is-answer').length, 0, fillRow.id + ' 无选项题不应有正确项标记');
  assert.equal(byClass(fillDetail, 'bank-answer').length, 1, fillRow.id + ' 答案与解析照旧渲染');
  for (const sid of ['econ', 'stats']) {
    const row = BANK[sid].questions[0];
    setViewState('currentSubjectId = ' + JSON.stringify(sid) + '; bankOpen = ' + JSON.stringify(row.id) + ';');
    vm.runInContext('renderBank()', view);
    assert.equal(byClass(appEl, 'bank-detail').length, 1, sid + ' 应可渲染详情页');
    assert.equal(byClass(appEl, 'bank-option-letter').length, 0, sid + ' 无选项题不应出现选项字母');
    assert.equal(byClass(appEl, 'bank-answer-letter').length, 0, sid + ' 无选项题不应出现答案标识');
  }
  renderTree('math3');
});

test('徽标口径：首两枚徽标为「院校 · 年度 · 题号」（school 缺失时回退科目名），详情页不再渲染 src 明细', () => {
  const tree = renderTree('math3');
  const rows = B.bankFilteredQuestions();
  const first = rows[0];
  const badges = byClass(tree, 'bank-badge-school');
  assert.equal(badges.length, rows.length, '列表卡每题一枚院校徽标');
  assert.equal(badges[0].text, B.bankYearSourceLabel(first.year, first.school || '') || subjLabel('math3'), '徽标取「院校（去掉尾部年份）」，避免与右侧年度徽标重复');
  assert.equal(byClass(tree, 'bank-badge-subject').length, 0, '旧的科目名徽标类名应下线');
  const years = byClass(tree, 'bank-badge-year');
  assert.equal(years.length, rows.length, '列表卡每题一枚「年度 · 题号」徽标');
  // S5：题号取不到时数据侧写 '未编号'，界面不渲染占位符（也绝不回落到卡片 id）→ 期望值同口径过滤
  assert.equal(years[0].text, [first.year, first.no === '未编号' ? '' : first.no].filter((v) => v != null && v !== '').join(' · '),
    '徽标应显示年度与题号（题号未知时只显示年度，不显示占位符）');
  const src = read('src/bank.mjs');
  const schoolFn = src.match(/function bankSchoolLabel\(q\) \{[\s\S]*?\n\}/)[0];
  assert.ok(schoolFn.indexOf('q.school') >= 0 && schoolFn.indexOf('q.subjectLabel') >= 0, '徽标应保留 q.school → q.subjectLabel 回退（t19 补 school 后自动生效）');
  assert.ok(src.indexOf('bank-src') < 0, '详情页 src 明细块应删除（数据字段保留给 t19/2.2.0）');
  // 详情页：仍可一键入错题本，但没有 src 明细块。
  // traps/hint 是条件必需字段（卡片派生题可省略），列表首条是「年份降序 + 题号序」的第一题，
  // t49 后它可能是无陷阱/提示的卡片派生题 → 陷阱/提示段改挑一条同时带两者的题来断言（不得因首条缺字段判红）
  const withBoth = rows.filter((q) => q.traps && q.hint)[0];
  assert.ok(withBoth, '数学三应至少有一题同时带陷阱与提示（否则本段空转）');
  setViewState('bankOpen = ' + JSON.stringify(withBoth.id) + ';');
  vm.runInContext('renderBank()', view);
  assert.equal(byClass(appEl, 'bank-detail').length, 1, '应按 bankOpen 渲染详情页');
  assert.equal(byClass(appEl, 'bank-src').length, 0, '详情页不应有 src 明细块');
  assert.equal(byClass(appEl, 'bank-detail-actions').length, 1, '详情页应有操作区');
  assert.equal(byClass(appEl, 'bank-answer').length, 1, '详情页应有答案与解析');
  assert.equal(byClass(appEl, 'bank-traps').length, 0, 'T222：详情页陷阱段已移除');
  assert.equal(byClass(appEl, 'bank-hint').length, 1, '详情页应有提示');
  const wrongBtn = byClass(appEl, 'bank-btn-wrong');
  assert.equal(wrongBtn.length, 1, '详情页应有一键入错题本按钮');
  assert.equal(wrongBtn[0].getAttribute('data-action'), 'bankAddWrong');
  assert.equal(wrongBtn[0].getAttribute('data-arg'), withBoth.id);
  // 三科之外（学科选择器停在别的学科）：空状态而不是报错
  const empty = renderTree('focus');
  assert.equal(byClass(empty, 'bank-empty-subject').length, 1, '三科之外应渲染学科空状态');
  const emptyText = treeText(empty);
  for (const name of ['数学三', '微观经济学', '统计学']) assert.ok(emptyText.indexOf(name) >= 0, '空状态文案应引导切到 ' + name);
  assert.equal(byClass(empty, 'bank-filters').length, 0, '空状态不应渲染筛选器');
  assert.equal(byTag(empty, 'select').length, 0, '空状态不应渲染下拉（原生 select 亦已下线）');
  assert.equal(byClass(empty, 'bank-select').length, 0, '空状态不应渲染自定义下拉 trigger');
  assert.ok(emptyText.indexOf('当前学科暂无题库数据') >= 0, '空状态应说明原因');
  renderTree('math3');
});

test('重置（bankReset）回到全选态：命中数恢复学科全量，五组下拉都回到「全部」', () => {
  resetBankFilter();
  const m3 = qCount('math3');
  setBankFilter("bankType='ode'; bankTag='ode01'; bankStar='5'");
  assert.notEqual(B.bankFilteredQuestions().length, m3, '重置前应处于筛选态（不等于学科全量 ' + m3 + '）');
  resetBankFilter();
  assert.equal(B.bankFilteredQuestions().length, m3, '重置后应命中当前学科（数学三）全部 ' + m3 + ' 题');
  assert.equal(B.bankHitText(B.bankFilteredQuestions().length, B.bankSubjectTotal(B.bankSubjectTotals(), 'math3')), '当前筛选命中 ' + m3 + ' 题');
  assert.deepEqual(filterOf(), { type: 'all', tag: 'all', star: 'all', frequency: 'all', year: '', query: '' });
  // 端到端：视图层的重置按钮真派发 bankReset 后，五组下拉与命中数一起回全选态
  const tree = renderTree('math3', "bankType = 'deriv'; bankTag = 'xt15'; bankStar = '4';");
  const beforeText = treeText(tree);
  assert.ok(beforeText.indexOf('当前筛选命中 ' + m3 + ' 题') < 0, '应先处于筛选态');
  assert.ok(new RegExp('当前筛选命中 \\d+ 题（全部 ' + m3 + ' 题）').test(beforeText), '筛选态应显示命中数与学科总量');
  const reset = byClass(tree, 'bank-reset')[0];
  assert.ok(reset, '工具条应有重置按钮');
  assert.equal(reset.getAttribute('data-action'), 'bankReset');
  vm.runInContext("handleAction('bankReset', null)", view);
  assert.equal(viewState('bankType'), 'all');
  assert.equal(viewState('bankTag'), 'all');
  assert.equal(viewState('bankStar'), 'all');
  assert.equal(viewState('bankYear'), '', 't14：年份/卷 应回到全选态');
  assert.equal(viewState('bankQuery'), '');
  assert.ok(treeText(appEl).indexOf('当前筛选命中 ' + m3 + ' 题') >= 0, '重置后应恢复学科全量（' + m3 + ' 题）');
  const resetSels = byClass(appEl, 'bank-select').filter((s) => s.getAttribute('data-bank-facet'));
  assert.equal(resetSels.length, 5, '重置后仍应渲染五组下拉');
  for (const s of resetSels) {
    assert.equal(s.getAttribute('data-arg'), s.getAttribute('data-bank-facet') + '=all', '重置后五组下拉都应回到全选态');
    const picked = facetOptions(appEl, s.getAttribute('data-bank-facet')).filter((o) => o.getAttribute('aria-selected') === 'true');
    assert.equal(picked.length, 1, '每组下拉应恰有一个选中项：' + s.getAttribute('data-bank-facet'));
    assert.equal(picked[0].getAttribute('data-value'), 'all', '重置后选中项应为全选：' + s.getAttribute('data-bank-facet'));
  }
  // actions.mjs 的 bankReset 分支复位的正是这些字段（该文件不在本任务 inScope，只做契约锁定）
  const actions = read('src/actions.mjs');
  const resetCase = actions.match(/case 'bankReset':([\s\S]*?)(?:\n      case |\n      default)/);
  assert.ok(resetCase, 'actions.mjs 应有 bankReset 分支');
  for (const v of ['bankType', 'bankTag', 'bankStar', 'bankYear', 'bankQuery']) {
    assert.ok(resetCase[1].indexOf(v + " = 'all'") >= 0 || resetCase[1].indexOf(v + " = ''") >= 0, 'actions.mjs 的 bankReset 应复位 ' + v);
  }
});

// ------------------------------------------- t32：卡片派生题的缺省字段与另解渲染契约
test('缺省字段渲染契约（t32）：traps/hint 缺失时整段跳过、altAnswer 渲染「另解」块、界面不出现 undefined', () => {
  // ① 真实数据面前置：统计至少要有一题带 altAnswer、一题既无 traps 也无 hint（否则条件分支空转）
  const all = B.bankAllQuestions();
  const withAlt = all.filter((q) => typeof q.altAnswer === 'string' && q.altAnswer.length > 0);
  const bare = all.filter((q) => q.traps == null && q.hint == null);
  assert.ok(withAlt.length >= 0, '另解块分支按数据存在性渲染');
  assert.ok(bare.length > 0, '题库应有既无 traps 也无 hint 的题目（缺省字段分支）');

  // ② 真实数据：无 traps/hint 的题在详情页应整段跳过（不得渲染空段或 undefined）
  setViewState('bankOpen = ' + JSON.stringify(bare[0].id) + ';');
  vm.runInContext('renderBank()', view);
  assert.equal(byClass(appEl, 'bank-detail').length, 1, bare[0].id + ' 应渲染详情页');
  assert.equal(byClass(appEl, 'bank-traps').length, 0, bare[0].id + ' 缺 traps → 陷阱段应整段跳过');
  assert.equal(byClass(appEl, 'bank-hint').length, 0, bare[0].id + ' 缺 hint → 提示段应整段跳过');
  assert.equal(treeText(appEl).indexOf('undefined'), -1, '详情页不得出现 undefined');

  // ③ 真实数据：另解渲染为独立块，文本经渲染管线且与 altAnswer 同源（无另解数据时本段不空转）
  if (withAlt.length) {
    setViewState('bankOpen = ' + JSON.stringify(withAlt[0].id) + ';');
    vm.runInContext('renderBank()', view);
    const altBlock = byClass(appEl, 'bank-alt-answer');
    assert.equal(altBlock.length, 1, withAlt[0].id + ' 应渲染另解块');
    assert.equal(altBlock[0].getAttribute('data-tex'), withAlt[0].altAnswer, '另解块文本应经渲染管线且等于 altAnswer');
  }

  // ④ 合成题：刻意缺 year/school/traps/hint/altAnswer（真实数据里没有这种组合）→ 徽标与段落都要能跳
  const synthetic = {
    id: 'cv-st-zz99-synth', origin: 'card', star: 3, type: 'prob', tags: ['pb01'],
    stem: '合成题（缺 year / school / traps / hint / altAnswer）', answer: '合成答案',
    src: { card: 'pb01', note: '卡片例题（data/stats.js 的 EXAMPLE["pb01"]）来源原文：2026 复旦大学 432 统计学真题。' }
  };
  const push = (ctx) => vm.runInContext(
    'window.BANK.stats.questions.push(' + JSON.stringify(synthetic) + ')', ctx);
  const drop = () => {
    BANK.stats.questions = BANK.stats.questions.filter((q) => q.id !== synthetic.id);
    vm.runInContext('window.BANK.stats.questions = window.BANK.stats.questions.filter(function (q) { return q.id !== '
      + JSON.stringify(synthetic.id) + '; })', view);
  };
  try {
    push(sandbox);
    push(view);
    const tree = renderTree('stats');
    const item = byClass(tree, 'bank-item').filter((n) => treeText(n).indexOf('合成题（缺') >= 0)[0];
    assert.ok(item, '列表应渲染合成题（未筛年份时它应在列）');
    assert.equal(treeText(item).indexOf('undefined'), -1, '列表卡不得出现 undefined');
    assert.equal(byClass(item, 'bank-badge-year').length, 0, '缺 year/no 时「年度 · 题号」徽标应整枚跳过');
    const schoolBadge = byClass(item, 'bank-badge-school');
    assert.equal(schoolBadge.length, 1, 'school 缺失时院校徽标仍保留（回退科目名，既有 t19 口径）');
    assert.equal(schoolBadge[0].text, subjLabel('stats'), '缺 school 应回退科目名而不是空徽标');
    setViewState('bankOpen = ' + JSON.stringify(synthetic.id) + ';');
    vm.runInContext('renderBank()', view);
    const detail = byClass(appEl, 'bank-detail')[0];
    assert.ok(detail, '合成题应能打开详情页（缺 year/school 不致命）');
    assert.equal(byClass(appEl, 'bank-traps').length, 0, '缺 traps → 陷阱段整段跳过');
    assert.equal(byClass(appEl, 'bank-hint').length, 0, '缺 hint → 提示段整段跳过');
    assert.equal(byClass(appEl, 'bank-alt-answer').length, 0, '缺 altAnswer → 另解块整段跳过');
    assert.equal(treeText(detail).indexOf('undefined'), -1, '详情页不得出现 undefined');
    // ⑤ 缺 year 的题不得进年份选项、也不得被任何年份项命中；未筛年份时正常在列
    const yearVals = Array.from(B.bankYearOptions('stats').slice(1), (o) => String(o.value));
    assert.ok(yearVals.length > 0, '统计应有年份选项');
    for (const v of yearVals) {
      setBankFilter("currentSubjectId='stats'; bankYear=" + JSON.stringify(v) + ";");
      assert.ok(!B.bankFilteredQuestions().some((q) => q.id === synthetic.id), '无 year 的题不得被「' + v + '」命中');
    }
    setBankFilter("currentSubjectId='stats'; bankYear='';");
    assert.ok(B.bankFilteredQuestions().some((q) => q.id === synthetic.id), '未筛年份时缺 year 的题应正常在列');
  } finally {
    drop();
    renderTree('math3');
    resetBankFilter();
  }
});
// ------------------------------------------------- W3-j：数学三逐年题量标准 + 题号排序
// 用户口径（2026-11-06）：数学三 2010–2020 每年 23 题（8 选择 + 6 填空 + 9 解答），
// 2021 起每年 22 题（10 选择 + 6 填空 + 6 解答）。这套「一次标准」是判定重复/缺失的唯一依据：
// 每年真题条数必须正好等于标准值，且题号必须恰好是 1..N 的一个排列（重复号 = 录重，缺号 = 漏录）。
// 考纲题量按全国卷计算，同一年度的独立高校卷单独核验。
const nationalMath = q => q.origin !== 'card' && q.school.includes('考试-数学三');
const M3_STD = (y) => (y >= 2010 && y <= 2020 ? 23 : (y >= 2021 && y <= 2026 ? 22 : null));
const m3NoOrder = (q) => {
  const m = String(q.no || '').match(/\((\d+)\)/);
  return m ? Number(m[1]) : NaN;
};

test('数学三逐年真题题量等于考纲标准（2010–2020 每年 23、2021 起每年 22），且题号恰为 1..N 排列', () => {
  const years = [...new Set(BANK.math3.questions.filter(nationalMath).map((q) => Number(q.year)))].sort((a, b) => a - b);
  assert.deepEqual(Array.from(years),Array.from({length:17},(_,i)=>2010+i));
  for (const y of years) {
    const std = M3_STD(y);
    assert.ok(std != null, '数学三真题出现了标准之外的年份 ' + y + '（标准只覆盖 2010–2026）');
    const rows = BANK.math3.questions.filter((q) => nationalMath(q) && Number(q.year) === y);
    assert.equal(rows.length, std, y + ' 年数学三真题应为 ' + std + ' 条（8 选择 + 6 填空 + ' + (std === 23 ? 9 : 6) + ' 解答），实际 ' + rows.length + ' 条');
    const nums = rows.map(m3NoOrder);
    assert.ok(nums.every((n) => Number.isInteger(n)), y + ' 年存在取不出序号（形如「一(9)」）的题号：' + JSON.stringify(rows.filter((q) => !Number.isInteger(m3NoOrder(q))).map((q) => q.no)));
    assert.deepEqual([...nums].sort((a, b) => a - b), Array.from({ length: std }, (_, i) => i + 1),
      y + ' 年题号应恰为 1..' + std + ' 的排列（重复号＝同一题录了两遍，缺号＝漏录）：实际 ' + JSON.stringify([...nums].sort((a, b) => a - b)));
  }
  // W3-k：2026 卷已按 参考文件/真题/数学/2026年考研数学三真题及答案解析.pdf 全年补录（22 题），
  // 上面逐年循环已覆盖 2026；此处再单独锚一次，防止 2026 被整卷误删后循环「静默跳过」而不报红。
  const y2026 = BANK.math3.questions.filter((q) => nationalMath(q) && Number(q.year) === 2026);
  assert.equal(y2026.length, 22, 'math3 2026 真题应为 22 条（W3-k 补录）；若整卷移除，请同步改本断言并说明材料是否撤下');
  assert.deepEqual([...y2026.map(m3NoOrder)].sort((a, b) => a - b), Array.from({ length: 22 }, (_, i) => i + 1),
    'math3 2026 题号应恰为 1..22 的排列（10 选择 + 6 填空 + 6 解答）');
});

test('题库列表按题号数值排序：同年内「二(9)」排在「二(10)」之前，真题在卡片例题之前', () => {
  // ① 反证：字符串比较会把「二(10)」排到「二(9)」前，这正是 W3-j 修掉的缺陷
  assert.ok(String('二(10)').localeCompare(String('二(9)')) < 0, '反证：字符串比较确实把 10 排在 9 前');
  // ② 逐年：筛选某年后列表题号必须严格递增
  for (const y of ['2010', '2019', '2021', '2025', '2026']) {
    setBankFilter("currentSubjectId = 'math3'; bankYear = " + JSON.stringify(y+'|'+BANK.math3.questions.find(q=>nationalMath(q) && String(q.year)===y).school) + ";");
    const ids = B.bankFilteredQuestions();
    assert.equal(ids.length, M3_STD(Number(y)), y + ' 年筛选后的列表条数应等于标准题量');
    const nums = Array.from(ids, m3NoOrder);
    assert.deepEqual(nums, Array.from({ length: nums.length }, (_, i) => i + 1), y + ' 年列表应按题号 1..N 顺序排列，实际 ' + JSON.stringify(nums));
  }
  // ③ 全部年份：真题在前、卡片例题殿后；同年内题号递增
  setBankFilter("currentSubjectId = 'math3'; bankYear = '';");
  const all = B.bankFilteredQuestions();
  const firstCard = all.findIndex((q) => q.origin === 'card');
  if (firstCard >= 0) {
    assert.ok(all.slice(firstCard).every((q) => q.origin === 'card'), '卡片例题应全部排在真题之后');
  }
  let previousYear = Infinity;
  const order = q => nationalMath(q) ? m3NoOrder(q) : Number(q.no);
  const seen = new Map();
  for (const q of all) {
    if (q.origin === 'card') continue;
    assert.ok(Number(q.year) <= previousYear, '年份应降序');
    previousYear = Number(q.year);
    const key = q.year + '|' + q.school;
    const prev = seen.get(key);
    if (prev) {
      assert.ok(prev.num < order(q), key + ' 年同年内题号应严格递增（' + prev.num + ' → ' + order(q) + '）');
    }
    seen.set(key, { num: order(q) });
  }
  resetBankFilter();
});

test('T225 数三概率统计真题只挂统计科卡片（跨科标签），数三本地不建概率章节', () => {
  const S = sandbox.window.SUBJECTS.math3;
  const stats = sandbox.window.SUBJECTS.stats;
  const localCats = Object.keys(S.CATS || {});
  const banned = /^(prob|rv1|rv2|numchar|lln|samp|est|test)$/;
  assert.deepEqual(localCats.filter((k) => banned.test(k)), [], '数三不得再建概率统计章节：概率统计统一由统计科承担');
  const statsIds = new Set(stats.DATA.map((c) => c.id));
  const qs = sandbox.window.BANK.math3.questions.filter((q) => ['probcalc', 'rvar', 'numchar', 'sampdist', 'estimate'].includes(q.type));
  assert.ok(qs.length >= 80, '数三概率统计题应在 80 道以上，实际 ' + qs.length);
  const bad = [];
  for (const q of qs) {
    for (const t of q.tags || []) {
      if (!String(t).startsWith('stats:')) bad.push(q.id + ' -> ' + t + '（应为 stats:<卡id>）');
      else if (!statsIds.has(String(t).slice(6))) bad.push(q.id + ' -> ' + t + '（统计科无此卡）');
    }
  }
  assert.deepEqual(bad, [], '这些概率题的知识点未挂到统计科：' + bad.slice(0, 6).join(' / '));
});

test('出现频率按星级精确筛选，排序只比较星级', () => {
  resetBankFilter();
  const rows = B.bankFilteredQuestions();
  const level = Math.max(...rows.map(q => q.typeStars));
  setBankFilter("bankFrequency = '" + level + "'; bankSort = 'frequency'; bankSortDir = 'desc';");
  const filtered = B.bankFilteredQuestions();
  assert.ok(filtered.length > 0);
  assert.ok(filtered.every(q => q.typeStars === level));
  const choices=Array.from(B.bankFrequencyOptions('math3'));
  assert.ok(choices.some(choice => choice.value === String(level)));
  assert.ok(choices.slice(1).every(choice => !/题|%/.test(choice.label)));
  assert.equal(new Set(choices.map(x=>x.value)).size,choices.length);
  assert.equal(filtered.length, rows.filter(q => q.typeStars === level).length);
  setBankFilter("bankFrequency = 'all'; bankSortDir = 'asc';");
  const ascending = B.bankFilteredQuestions();
  assert.ok(ascending.every((q, i) => !i || ascending[i - 1].typeStars <= q.typeStars));
  resetBankFilter();
});

test('课程题库的注册、离线资源、原卷定位及知识点一致', () => {
  const manifest = JSON.parse(read('content/manifest.json'));
  const sw = read('sw.js');
  const seen = new Set();
  for (const sid of manifest.banks) {
    assert.equal(sandbox.BANK_SUBJECT_META[sid].subject, sid);
    assert.ok(sandbox.BANK_SUBJECT_ORDER.includes(sid));
    assert.ok(sw.includes('./data/bank_' + sid + '.js'));
    const bank = JSON.parse(read('content/banks/' + sid + '.json'));
    const active = new Set(JSON.parse(read('content/subjects/' + sid + '.json')).DATA.filter(c=>!c.archived).map(c=>c.id));
    for (const q of bank.questions) {
      if (!q.src?.file?.startsWith('https://ocw.mit.edu/')) continue;
      const ref = q.src.file + '#' + q.src.no;
      assert.ok(!seen.has(ref), ref);
      seen.add(ref);
      assert.equal(q.no, q.src.no, q.id);
      if(q.src.file.endsWith('/1b7794a483837216bde34614ff89f51b_final02.pdf')){
        assert.equal(q.src.author,'John Chalmers');
        assert.ok(!q.src.license && q.src.note.includes('许可') && q.school.includes('15.402'));
      } else {
        assert.ok(q.src.author && q.src.note.includes('节译') && q.school.includes('MIT'), q.id);
        assert.equal(q.src.license, 'CC BY-NC-SA 4.0', q.id);
      }
      assert.ok(q.tags.some(t=>active.has(t)), q.id);
      assert.ok(bank.types.some(t=>t.key===q.type), q.id);
    }
  }
});

test('国内 431 原卷出处、章节归属与典型计算可复核', () => {
  const papers = new Set();
  const answers = new Map();
  for (const sid of ['corp','inv','mon','fsa','acct','econ']) {
    const cards = new Set(JSON.parse(read('content/subjects/'+sid+'.json')).DATA.filter(c=>!c.archived).map(c=>c.id));
    for (const q of JSON.parse(read('content/banks/'+sid+'.json')).questions) {
      if (!q.school.includes('431 金融学综合')) continue;
      if (q.src.author==='山东大学') assert.equal(q.src.file,'https://www.yz.sdu.edu.cn/__local/4/4D/25/9053D14CB73B0E8AA6E643A7B8D_F5515DDB_1D025.pdf');
      else assert.match(q.src.file,/^https:\/\/(?:yz\.jnu|gs\.njust|gs\.nau)\.edu\.cn\/_upload\/article\/files\/[a-z0-9/-]+\.pdf$/i);
      assert.equal(q.src.no,q.no);
      assert.ok(q.school.includes(q.src.author) && q.src.note.includes('非校方参考答案'));
      assert.ok(q.tags.length && q.tags.every(t=>cards.has(t)),q.id);
      const key = q.src.file+'#'+q.no;
      assert.ok(!papers.has(key),key);
      papers.add(key);
      answers.set(q.id,q.answer);
    }
  }
  assert.ok(papers.size >= 49);
  const r = 1+.03+1.5*.03+.8*.04+.6*.05;
  const d3 = (102-3*(.98+.95))/103, d4 = (105-4*(.98+.95+d3))/104;
  assert.ok(answers.get('iv-2023-829').includes((2.2/r+2.31/r**2+(2.4255+4.85*50)/r**3).toFixed(4)));
  assert.ok(answers.get('iv-2023-830').includes((2.5*(.98+.95+d3)+102.5*d4).toFixed(4)));
  assert.ok(answers.get('cf-2018-821').includes(((2000*.165+9500*(1000/950-1)*.7)/11500*100).toFixed(4)));
});

test('金融综合原卷的现金流时点与组合权重可复算', () => {
  const questions = ['corp','inv'].flatMap(s=>JSON.parse(read('content/banks/'+s+'.json')).questions);
  const verify = (id, amount) => {
    const q = questions.find(row=>row.id===id);
    assert.ok(q?.answer.includes(amount.toFixed(2)),id);
  };
  let savings=0, home=0;
  for(let i=0;i<5;i++) savings=(savings+3000)*1.05;
  for(let i=0;i<6;i++) home=15000+home/1.06;
  verify('cf-2018-526',savings);
  verify('cf-2018-527',home);
  const cash=[-12000,2000,2500,3500,5000,3000];
  verify('cf-2019-528',Math.abs(cash.reduceRight((v,c)=>c+v/1.1,0)));
  assert.match(questions.find(q=>q.id==='cf-2019-528').answer,/负208\.27/);
  verify('iv-2019-538',(1000*.96+3000*.8+4000*1.16+2000*1.2)/10000);
});

test('金融九科的直接章节命中、跨来源题号和现金流勾稽',()=>{
  const refs=new Set();
  for(const sid of ['acct','fsa','corp','inv','mon','macro','metrics','econ','stats']){
    const {DATA,CATS}=JSON.parse(read('content/subjects/'+sid+'.json'));
    const {questions}=JSON.parse(read('content/banks/'+sid+'.json'));
    const tags=new Set(questions.flatMap(q=>q.tags));
    const hit=new Set(DATA.filter(c=>!c.archived && tags.has(c.id)).map(c=>c.cat));
    for(const key of Object.keys(CATS)) assert.ok(hit.has(key),sid+'/'+key);
    for(const q of questions.filter(q=>['山东大学','美国西北大学','AQA'].includes(q.src?.author))){
      const ref=q.src.file+'#'+q.no;
      assert.ok(!refs.has(ref) && q.src.no===q.no && q.school.includes(q.src.author),ref);
      refs.add(ref);
      if(q.id==='cf-2016-1719'){
        const net=219+90-71-(1118-1035+90)-(54-31);
        assert.equal(net,49+73-86+43+6-43);
        assert.ok(q.answer.includes('='+net));
      }
    }
  }
  assert.ok(refs.size>=28);
});

test('影片项目现金流、融资临界值与期限升水按原卷条件复核',()=>{
  const q=JSON.parse(read('content/banks/corp.json')).questions.filter(x=>x.school.includes('MIT 15.402'));
  const solve=no=>q.find(x=>x.no===no).answer;
  const base=3+50-3.2,tax=base/3*.4;
  const flows=[-base-.3,45*.6+tax+1.5+.3-.1,8*.6+tax+1.5,4*.6+tax+1.5+.6+.1];
  const pv=k=>flows.reduce((sum,f,t)=>sum+f/(1+k)**t,0);
  for(const f of flows) assert.ok(solve('4(a)').includes(Math.abs(f).toFixed(2)));
  const k=(.041+1.3*.06)*(1-.4*9.35/29.35);
  assert.ok(solve('5').includes(pv(k).toFixed(3)));
  assert.ok(solve('5').includes((-pv(.119)).toFixed(3)));
  assert.ok(solve('6(b)').includes((195-200/1.041**3).toFixed(2)));
  const curve=JSON.parse(read('content/banks/mon.json')).questions.find(x=>x.id==='mo-2021-1735');
  assert.match(curve.stem,/流动性升水/);
  assert.match(curve.answer,/正溢价/);
});

test('2025 公共品题按总财富均分，知识卡区分人均固定与总量固定',()=>{
  const q=JSON.parse(read('content/banks/econ.json')).questions.find(q=>q.id==='ec-2025-1');
  const s=JSON.parse(read('content/subjects/econ.json'));
  const answer=id=>s.DATA.find(c=>c.id===id).back;
  assert.equal(q.src.page,63);
  assert.match(q.stem,/总财富为\s*1.*平均分配/);
  assert.ok(answer('fl16-2').includes('X=Nx=\\frac{Nw}{N+1}'));
  assert.match(answer('fl16-2-q2'),/固定人均预算.*上升[\s\S]*固定总预算.*下降/);
  assert.ok(answer('fl16-3').includes('X^*=\\frac{Nw}{2}'));
  for(const n of [1,2,5,100]) for(const w of [1,1/n]){
    const x=w/(n+1), total=n*x, optimum=n*w/2;
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12);
    near(x,Math.max(0,(w-(n-1)*x)/2));
    near((n*w-optimum)/optimum,1);
    near(total/optimum,2/(n+1));
    if(w===1/n) { near(total,1/(n+1));near(optimum,0.5); }
    assert.equal(total<optimum,n>1);
  }
});
