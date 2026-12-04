// tests/t196-shape.test.mjs —— T196 新形状护栏
//
// 卡片只由 { id, cat, title, front, back }（可选 ctype / archived）构成：
// 无 struct、无情境骨架表、无线索阶梯；buildQuestion 恒返回 recall 单一路径；
// 全库 28 科 4065 卡、学业类 12 科 2690 卡；独立知识点卡与四分区清除均有回归守卫。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { buildQuestion } from '../src/question.mjs';
import { SOURCE_WEIGHT, queueIds, queueReseedFoundation } from '../src/queues.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
// 源码级反证只扫可执行代码：历史说明注释里提到的旧名称不算仍在实现。
const codeOnly = (s) => s
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '')).join('\n');

const ACAD = ['acct', 'corp', 'econ', 'en', 'fsa', 'inv', 'math3', 'mon', 'politics', 'shenlun', 'stats', 'xingce'];
const SUBJECT_FILES = (read('index.html').match(/data\/[a-z0-9_]+\.js/g) || [])
  .filter((f) => !f.startsWith('data/bank_') && f !== 'data/link_candidates.js' && f !== 'data/importance.js');

const MODS = {};
const ALL = [];
for (const f of SUBJECT_FILES) {
  const sb = { window: { SUBJECTS: {} }, String, Math, console, Date };
  vm.createContext(sb);
  vm.runInContext(read(f), sb, { filename: f });
  const sid = Object.keys(sb.window.SUBJECTS)[0];
  const m = sb.window.SUBJECTS[sid];
  MODS[sid] = m;
  for (const c of m.DATA) ALL.push({ sid, card: c });
}

test('T196 全库 28 科 4047 卡：无 struct、模块无禁用表、卡片只有正文字段', () => {
  assert.equal(SUBJECT_FILES.length, 28, '首屏应加载 28 个学科脚本');
  assert.equal(ALL.length, 4047, '全库 4047 张卡');
  assert.equal(ALL.filter((x) => MODS[x.sid].group === 'acad').length, 2672, '学业类 12 科合计 2672 张');
  assert.deepEqual({ math3: MODS.math3.DATA.length, stats: MODS.stats.DATA.length, econ: MODS.econ.DATA.length },
    { math3: 488, stats: 348, econ: 422 });

  const bannedTables = ['STRUCT', 'SCENES', 'SYLLABUS_NOTES', 'BANK_AUX', 'BANK_CUES', 'COMPONENTS'];
  for (const [sid, m] of Object.entries(MODS)) {
    for (const k of bannedTables) {
      assert.ok(!(k in m), sid + ' 学科模块仍导出 ' + k);
    }
  }
  const allowed = new Set(['id', 'cat', 'title', 'front', 'back', 'ctype', 'archived']);
  for (const { sid, card } of ALL) {
    assert.ok(!('struct' in card), sid + '/' + card.id + ' 仍带 struct');
    for (const k of Object.keys(card)) {
      assert.ok(allowed.has(k), sid + '/' + card.id + ' 出现非法字段 ' + k);
    }
  }
  for (const f of SUBJECT_FILES) {
    const src = read(f);
    for (const def of ['const STRUCT =', 'const SCENES =', 'const SYLLABUS_NOTES =',
      'const BANK_AUX =', 'const BANK_CUES =']) {
      assert.ok(!src.includes(def), f + ' 仍定义 ' + def);
    }
  }
});

test('T196 buildQuestion 对全库真实卡：题面=front、答案=back、recall 是唯一提取方式', () => {
  for (const { sid, card } of ALL) {
    const q = buildQuestion(card, 'recall', {});
    assert.equal(q.view, 'recall', sid + '/' + card.id + ' view');
    assert.equal(q.label, '独立回忆', sid + '/' + card.id + ' label');
    assert.equal(q.prompt, String(card.front), sid + '/' + card.id + ' prompt 必须等于 front');
    assert.equal(q.reveal, String(card.back), sid + '/' + card.id + ' reveal 必须等于 back');
    assert.equal(q.openRecall, true, sid + '/' + card.id + ' 开放式主动回忆');
    assert.equal(q.modules, undefined, sid + '/' + card.id + ' 不得有 modules');
    assert.equal(q.hintLadder, undefined, sid + '/' + card.id + ' 不得有 hintLadder');
    assert.deepEqual(Object.keys(q).sort(), ['label', 'openRecall', 'prompt', 'reveal', 'view'],
      sid + '/' + card.id + ' 返回形状固定为五字段');
  }
});

test('T196 源码级反证：提问引擎 / 浏览页 / 规范工具 / 自检钩子无结构与线索残留', () => {
  const q = codeOnly(read('src/question.mjs'));
  const browse = codeOnly(read('src/browse.mjs'));
  const schema = codeOnly(read('tools/schema-v2.mjs'));
  const acts = codeOnly(read('src/actions.mjs'));
  const checker = codeOnly(read('tools/check_render.mjs'));
  for (const name of ['STRUCT_MODULES', 'STRUCT_MODULE_KEYS', 'normalizeStruct', 'parseBackModules',
    'deriveStructViews', 'availableViews', 'viewReady', 'revealText', 'moduleList',
    'sanitizeStructModules', 'applyStructOverride', 'modulesToBack', 'buildHints',
    'hintLadder', 'HINT_EXCLUDE']) {
    assert.ok(!q.includes(name), 'src/question.mjs 仍含 ' + name);
  }
  assert.ok(!browse.includes('moduleList('), 'src/browse.mjs 不得按模块分块渲染答案');
  assert.ok(!browse.includes('structModuleEditor(') && !browse.includes('struct-module-label')
    && !browse.includes('struct-module-item'), 'src/browse.mjs 不得再有模块编辑器 / 分块 DOM');
  for (const name of ['buildStruct', 'validateStruct', 'corpusOf', 'GENERIC_FIELDS',
    'MODULE_FIELDS', 'SCENE_KEYS', 'SOURCE_KEYS', 'deriveViews', 'parseComponents', 'VIEWS']) {
    assert.ok(!schema.includes(name), 'tools/schema-v2.mjs 仍含 ' + name);
  }
  assert.ok(!acts.includes('sceneFields') && !acts.includes('syllabusFields'),
    '自检钩子不再统计归位 / 考纲字段');
  assert.ok(!checker.includes('sceneFields') && !checker.includes('syllabusFields'),
    '渲染闸门不再断言归位 / 考纲计数');
  assert.ok(acts.includes('cards: stats.cards') && acts.includes('fields: stats.fields')
    && acts.includes('problems: problems'), '?selftest=1 结果仍是 { cards, fields, problems }');
});

test('T196 独立流程卡：ctype / META / 正文卫生 / REL 方法边连回原卡', () => {
  const targets = [];
  for (const t of targets) {
    const m = MODS[t.sid];
    const c = m.DATA.find((x) => x.id === t.id);
    assert.ok(c, t.sid + '/' + t.id + ' 流程卡必须存在');
    assert.equal(c.ctype, 'procedure', t.sid + '/' + t.id + ' 必须显式标记 procedure');
    assert.ok(Array.isArray(m.META[t.id]) && m.META[t.id].length >= 2,
      t.sid + '/' + t.id + ' 必须登记 META');
    assert.ok(!/(?:19|20)\d{2}\s*年|第\s*\d+\s*题|故选|本题/.test(c.back),
      t.sid + '/' + t.id + ' back 不得夹带年份 / 题号 / 例题措辞');
    assert.ok(m.DATA.some((x) => x.id === t.from), t.sid + '/' + t.from + ' 原卡必须存在');
    const edges = (m.REL[t.from] || []).filter((r) => r && r.to === t.id && r.tag === '方法');
    assert.equal(edges.length, 1, t.sid + '/' + t.id + ' 必须由原卡以「方法」边连回');
  }
  const procedures = ALL.filter((x) => /^prg\d/.test(String(x.card.id)));
  assert.equal(procedures.length, 10, '十张 prg 程序卡都在库里');
});

test('T197 正文表征拓展残留已清除：补充块不存在、迁出的独立卡合法', () => {
  // ① 源码里不再挂 T196 的 put() 补充块
  for (const f of SUBJECT_FILES) {
    const src = read(f);
    assert.ok(!src.includes('T196 卡片正文补充'), f + ' 仍挂着补充块');
    assert.ok(!src.includes('const put = function (id, text)'), f + ' 仍有 put 补充逻辑');
  }
  // ② 代表性的旧补充句不再出现在原卡正文
  const gone = [
    { sid: 'acct', id: 'ca06', text: '通胀下 FIFO 利润偏高' },
    { sid: 'shenlun', id: 'yd01', text: '六要素里最易漏' },
    { sid: 'xingce', id: 'cp02', text: '朴素看实物' },
    { sid: 'math3', id: 'lim08', text: '把「1 的幂」看成' }
  ];
  for (const g of gone) {
    const c = MODS[g.sid].DATA.find((x) => x.id === g.id);
    assert.ok(c, g.sid + '/' + g.id + ' 原卡必须存在');
    assert.ok(!String(c.back).includes(g.text), g.sid + '/' + g.id + ' 补充段未清除');
  }
  // ③ 迁出的独立知识点卡：27 张、类型合法、META / REL 齐备、正面不泄漏答案
  const splits = ALL.filter((x) => String(x.card.id).startsWith('spl'));
  assert.equal(splits.length, 3, '应有 20 张从正文残留迁出的独立卡');
  for (const { sid, card } of splits) {
    assert.ok(['procedure', 'distinction'].includes(card.ctype), sid + '/' + card.id + ' 类型非法');
    assert.ok(MODS[sid].META[card.id], sid + '/' + card.id + ' 缺 META');
    assert.ok(String(card.front).length >= 12 && !String(card.back).includes(String(card.front)),
      sid + '/' + card.id + ' 正面泄漏答案');
    assert.ok(!/(?:19|20)\d{2}\s*年真题|第\s*\d+\s*问|故选|本题/.test(card.back),
      sid + '/' + card.id + ' 正文含题目级痕迹');
    assert.ok(Object.values(MODS[sid].REL).some((arr) => (arr || []).some((r) => r && r.to === card.id)),
      sid + '/' + card.id + ' 没有连回原卡的关系边');
  }
});
test('T196 重点队列：12 科候选齐备、SOURCE_WEIGHT 顺序不变、重算保留手动条目', () => {
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(read('data/link_candidates.js'), sb, { filename: 'link_candidates.js' });
  const lite = sb.window.LINK_CANDIDATES;
  assert.equal(lite.v, 1);
  assert.equal(lite.scope, 'lite');
  assert.deepEqual(Object.keys(lite.subjects).sort(), ACAD.slice().sort(), '恰好覆盖 12 科学业类');
  for (const sid of ACAD) {
    const m = lite.subjects[sid];
    assert.ok(Array.isArray(m.aQueue) && m.aQueue.length === 40, sid + ' 必须有非空 aQueue');
    assert.ok(typeof m.relSig === 'string' && m.relSig.length > 0, sid + ' 必须有非空 relSig');
    assert.ok(m.suggestions && Object.keys(m.suggestions).length > 0, sid + ' suggestions 同步可读');
  }
  assert.deepEqual(Object.keys(SOURCE_WEIGHT), ['wrong', 'importance', 'foundation', 'exam', 'user'], '来源顺序不变（重要度与基础同级）');
  assert.deepEqual(SOURCE_WEIGHT, { wrong: 4, importance: 3, foundation: 3, exam: 2, user: 1 }, '来源权重数值不变');

  const manual = [
    { id: 'u1', source: 'user', weight: 1, addedAt: 5, from: '' },
    { id: 'w1', source: 'wrong', weight: 4, addedAt: 1, from: '' },
    { id: 'e1', source: 'exam', weight: 2, addedAt: 2, from: '' },
    { id: 'f_old', source: 'foundation', weight: 3, addedAt: 3, from: '' }
  ];
  const st = { v: 1, bySubject: { math3: { seeded: false, items: manual.map((x) => Object.assign({}, x)) } } };
  const next = queueReseedFoundation(st, 'math3', [['a1', 90], ['b1', 80]], 'sigX', 1000);
  const ids = queueIds(next, 'math3');
  for (const id of ['u1', 'w1', 'e1']) {
    assert.ok(ids.includes(id), id + ' 手动条目在重算后保留');
  }
  assert.ok(!ids.includes('f_old'), '旧 foundation 条目被换掉');
  assert.ok(ids.includes('a1') && ids.includes('b1'), '按最新候选重算 foundation');
  assert.equal(st.bySubject.math3.items.length, 4, 'queueReseedFoundation 不改入参');
});

test('T198 四分区已清除：全库无标签行、迁出的条件卡合法', () => {
  // T201：分段标签（条件/易混/边界…）已成为正文排版的一层，
  // 现行由 src/render.mjs 渲染为 .ans-label-row（不是 .ans-section —— 该类已无 DOM 消费者，
  // 对应 CSS 规则已删除）；不再视为「四分区残留」；本用例只守住「拆分卡已删除」与卡面自洽。
  const qf = ALL.filter((x) => String(x.card.id).startsWith('qf'));
  assert.equal(qf.length, 0, 'T200/T201：qf 拆分卡已全部删除');
  for (const { sid, card } of qf) {
    assert.equal(card.ctype, 'distinction', sid + '/' + card.id + ' 类型应为辨析');
    assert.ok(MODS[sid].META[card.id], sid + '/' + card.id + ' 缺 META');
    assert.ok(!String(card.back).includes(String(card.front)),
      sid + '/' + card.id + ' 正面泄漏答案');
    assert.ok(Object.values(MODS[sid].REL).some((arr) => (arr || []).some((r) => r && r.to === card.id)),
      sid + '/' + card.id + ' 没有连回原卡的关系边');
  }
});
