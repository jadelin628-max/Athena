import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import {
  FSRS_S_MIN, fsrsInitStability, fsrsInitDifficulty, fsrsShortTermStability,
  fsrsRetention, fsrsDifficulty, fsrsLapseStability, fsrsSuccessStability, fsrsInterval
} from '../src/fsrs-core.mjs';

// quiz.mjs 不在 tools/build.mjs 的 STRIP 集合内（浏览器里是同一 IIFE，不能出现 export），
// 所以自测纯函数放进 TESTABLE 标记块，单测用标记块抽取到 vm 求值——与 pref-scope / act-settings 同款。
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'src/quiz.mjs'), 'utf8');
const BEGIN = '// ===== BEGIN TESTABLE quiz core helpers =====';
const END = '// ===== END TESTABLE quiz core helpers =====';
const a = src.indexOf(BEGIN);
const b = src.indexOf(END);
if (a < 0 || b < 0) throw new Error('quiz.mjs 缺少 quiz core helpers 标记块');
const block = src.slice(a + BEGIN.length, b);
const sandbox = {};
vm.runInNewContext(block + '\n' + [
  'this.QUIZ_MAX_COUNT = QUIZ_MAX_COUNT;',
  'this.QUIZ_DEFAULT_COUNT = QUIZ_DEFAULT_COUNT;',
  'this.QUIZ_WEAK_ACC = QUIZ_WEAK_ACC;',
  'this.QUIZ_DIFF_MIN = QUIZ_DIFF_MIN;',
  'this.QUIZ_DIFF_MAX = QUIZ_DIFF_MAX;',
  'this.QUIZ_DEFAULT_DIFF = QUIZ_DEFAULT_DIFF;',
  'this.QUIZ_UNCATED = QUIZ_UNCATED;',
  'this.QUIZ_MAX_RECORDS = QUIZ_MAX_RECORDS;',
  'this.quizDefaultConfig = quizDefaultConfig;',
  'this.quizShuffle = quizShuffle;',
  'this.quizClampNum = quizClampNum;',
  'this.quizStarNorm = quizStarNorm;',
  'this.quizSanitizeRange = quizSanitizeRange;',
  'this.quizSanitizeConfig = quizSanitizeConfig;',
  'this.quizFilterEntries = quizFilterEntries;',
  'this.quizBuildCardQueue = quizBuildCardQueue;',
  'this.quizAgainIds = quizAgainIds;',
  'this.quizVerdict = quizVerdict;',
  'this.quizBuildCardReport = quizBuildCardReport;',
  'this.quizBuildWrongCardReport = quizBuildWrongCardReport;',
  'this.quizLogStats = quizLogStats;',
  'this.quizCardCandidates = quizCardCandidates;',
  'this.quizWrongCardCandidates = quizWrongCardCandidates;',
  'this.quizWrongRequeueIds = quizWrongRequeueIds;',
  'this.quizEnqueue = quizEnqueue;',
  'this.quizEnqueueActive = quizEnqueueActive;'
].join('\n'), sandbox);

// vm 里造的对象跨 realm，deepStrictEqual 会因原型不同判不等——比较前统一转成本 realm 的普通值
const clean = (v) => JSON.parse(JSON.stringify(v));

// 执行真实自测控制器；只替换浏览器、存储和已单独对拍的调度入口。
function quizRuntime(storage = new Map(), now = new Date(2026, 11, 12, 10).getTime(), db) {
  let clock = now;
  const calls = [];
  const ctx = {
    Date: class extends Date { constructor(...args) { super(...(args.length ? args : [clock])); } static now() { return clock; } },
    localStorage: { getItem: k => storage.get(k) || null, setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k) },
    currentSubjectId: 'math3', currentModule: 'cards', quiz: null,
    wrongEnsureBank() {}, wrongKnowledgeIds: w => w.linked || [],
    wrongLiveView: w => ({ q: w.q || '', a: w.a || '', options: null }),
    wrongRenderQuestion: (node, live) => { node.textContent = live.q; },
    DATA: ['a', 'b'].map(id => ({ id, cat: 'c' })),
    DB: db || { cards: Object.fromEntries(['a', 'b'].map(id => [id, { state: 'review', due: now, lastR: now - 86400000, ivl: 1, reps: 2 }])), wrongs: {}, settings: {}, log: { quiz: [], counts: {}, revlogs: [] } },
    renderApp() {}, saveDB() {}, flushSave() {}, warnStorageFailure() {}, toast() {},
    todayStr: () => new Date(clock).toLocaleDateString('en-CA')
  };
  ctx.card = id => ctx.DB.cards[id];
  ctx.applyRating = (id, r) => { calls.push([id, r]); Object.assign(ctx.card(id), { due: clock + 60000, reps: ctx.card(id).reps + 1 }); };
  ctx.pushRevlog = (id, r) => ctx.DB.log.revlogs.push({ cid: id, r: r + 1 });
  ctx.settleCardDue = (c, ts) => { c.due = ts; };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.quizActiveAdd = ids => ({ queued: Array.from(ids), already: [] });
  return {
    ctx, calls, storage,
    start(ids = ['a']) {
      ctx.quiz = { mode: 'cards', cfg: { diff: [1, 5], mastery: [0, 100], cats: [] }, qs: ids.map(id => ({ id, cat: 'c', revealed: false, done: false })), idx: 0, answers: [], pendingSettle: {}, settled: {}, startedAt: clock, recordAt: clock, qAt: clock, linkedAdded: [], linkedAlready: [], retryIds: {}, report: null };
    },
    rate(r) { ctx.quiz.qs[ctx.quiz.idx].revealed = true; ctx.doQuizRate(r); },
    next() { ctx.quizNext(); },
    advance(ms) { clock += ms; }
  };
}

test('知识卡报告：首答十张与四次回炉分开，章节和首答回忆率不被回炉改写', () => {
  const first = Array.from({ length: 10 }, (_, i) => ({ id: 'c' + i, cat: 'c', r: i < 4 ? 0 : 2 }));
  const retries = first.slice(0, 4).map(a => ({ ...a, r: 2, retry: true }));
  const rep = clean(sandbox.quizBuildCardReport({ answers: first.concat(retries), ms: 1000 }));
  assert.equal(rep.total, 10);
  assert.equal(rep.pct, 60);
  assert.equal(rep.retryCount, 4);
  assert.equal(rep.retryRecovered, 4);
  assert.equal(rep.byCat[0].n, 10);
  assert.equal(rep.weakIds.length, 4);
});

test('知识卡回炉：三次遗忘只结算一次，每次实际作答只记一条日志', () => {
  const rt = quizRuntime(); rt.start();
  rt.rate(0); rt.next(); rt.rate(0); rt.next(); rt.rate(0);
  assert.equal(rt.calls.length, 1);
  assert.equal(rt.ctx.DB.log.revlogs.length, 3);
  assert.equal(rt.ctx.quiz.report.total, 1);
  assert.equal(rt.ctx.quiz.report.retryCount, 2);
  assert.equal(rt.ctx.card('a').lastR, rt.ctx.Date.now());
  assert.equal(rt.ctx.card('a').ivlR, rt.ctx.card('a').ivl);
  const end = new Date(rt.ctx.Date.now()); end.setHours(23, 59, 59, 999);
  assert.ok(rt.ctx.card('a').due > end.getTime());
  rt.ctx.finishQuiz();
  assert.equal(rt.calls.length, 1);
  assert.equal(rt.ctx.DB.log.quiz.length, 1);
});

test('知识卡首答良好不改排期，未作答不能点下一张跳过', () => {
  const rt = quizRuntime(); rt.start();
  rt.next(); assert.equal(rt.ctx.quiz.idx, 0);
  const before = clean(rt.ctx.card('a'));
  rt.rate(2);
  assert.deepEqual(clean(rt.ctx.card('a')), before);
  assert.equal(rt.ctx.DB.log.revlogs.length, 0);
});

test('提前结束：只结算已答遗忘卡，不给未答卡评分，重复结束不重复落账', () => {
  const rt = quizRuntime(); rt.start(['a', 'b']); rt.rate(0);
  const beforeB = clean(rt.ctx.card('b'));
  rt.ctx.endQuiz(); rt.ctx.endQuiz();
  assert.deepEqual(rt.calls, [['a', 0]]);
  assert.equal(rt.ctx.DB.log.revlogs.length, 1);
  assert.deepEqual(clean(rt.ctx.card('b')), beforeB);
  assert.equal(rt.ctx.quiz.report.total, 1);
  assert.equal(rt.ctx.quiz.report.unanswered, 1);
  assert.equal(rt.ctx.DB.log.quiz.length, 1);
});

test('刷新及跨日：恢复未完成回炉，按恢复后的最终结果结算，报告不重复写入', () => {
  const rt = quizRuntime(); rt.start(); rt.rate(0);
  const nextDay = rt.ctx.Date.now() + 86400000;
  const resumed = quizRuntime(rt.storage, nextDay, clean(rt.ctx.DB));
  assert.equal(resumed.ctx.restoreQuizSession(), true);
  resumed.next(); resumed.rate(2);
  assert.deepEqual(resumed.calls, [['a', 2]]);
  assert.equal(resumed.ctx.DB.log.revlogs.length, 2);
  assert.equal(resumed.ctx.quiz.report.total, 1);
  assert.equal(resumed.ctx.quiz.report.pct, 0);
  assert.equal(resumed.ctx.quiz.report.retryRecovered, 1);
  const end = new Date(nextDay); end.setHours(23, 59, 59, 999);
  assert.ok(resumed.ctx.card('a').due > end.getTime());
  const finished = quizRuntime(rt.storage, nextDay + 1000, clean(resumed.ctx.DB));
  assert.equal(finished.ctx.restoreQuizSession(), true);
  finished.ctx.finishQuiz();
  assert.equal(finished.calls.length, 0);
  assert.equal(finished.ctx.DB.log.quiz.length, 1);
});

test('切换来源和科目：本地自测快照隔离，损坏快照不会恢复', () => {
  const rt = quizRuntime(); rt.start(); rt.rate(0); rt.ctx.quiz = null;
  rt.ctx.currentModule = 'wrong'; assert.equal(rt.ctx.restoreQuizSession(), false);
  rt.ctx.currentModule = 'cards'; rt.ctx.currentSubjectId = 'econ';
  assert.equal(rt.ctx.restoreQuizSession(), false);
  rt.ctx.currentSubjectId = 'math3'; assert.equal(rt.ctx.restoreQuizSession(), true);
  for (const key of rt.storage.keys()) rt.storage.set(key, '{bad json');
  rt.ctx.quiz = null; assert.equal(rt.ctx.restoreQuizSession(), false);
});

test('加载学习库：保留自测次日结算，仍修复普通学习卡的异常远期排期', () => {
  const now = Date.now();
  const end = new Date(now); end.setHours(23, 59, 59, 999);
  const deferred = end.getTime() + 60000;
  const ctx = { Date, DATA: [{ id: 'quiz' }, { id: 'broken' }], BASE_SUBJ: { DATA: [{ id: 'quiz' }, { id: 'broken' }] }, TARGET_S_DEFAULT: 90, GOAL_DEFAULT: '考试', currentSubjectId: 'math3',
    refreshData() {}, saveDB() {}, storeQuizCfg: r => r || {}, storeQuizRecords: r => r || [] };
  const store = fs.readFileSync(path.join(root, 'src/store.mjs'), 'utf8');
  const retain = store.slice(store.indexOf('  function retainKnownCardRecords('), store.indexOf('  // 卡片只有'));
  vm.runInNewContext(retain + store.slice(store.indexOf('  function dailyNewLimit('),store.indexOf('  function prefDefaults(')) + store.slice(store.indexOf('  function normalizeDB('), store.indexOf('  function dbReadyForCurrent(')), ctx);
  ctx.normalizeDB({ cards: {
    quiz: { state: 'relearning', lastR: now, due: deferred },
    broken: { state: 'learning', lastR: now, due: now + 2 * 86400000 }
  } });
  assert.equal(ctx.DB.cards.quiz.due, deferred);
  assert.ok(ctx.DB.cards.broken.due <= Date.now());
});

test('旧会话快照：学习库已经完成结算时不重放排期', () => {
  const rt = quizRuntime(); rt.start(); rt.rate(0);
  const stale = new Map(rt.storage);
  rt.next(); rt.rate(2);
  const resumed = quizRuntime(stale, rt.ctx.Date.now() + 1000, clean(rt.ctx.DB));
  assert.equal(resumed.ctx.restoreQuizSession(), true);
  resumed.ctx.endQuiz();
  assert.equal(resumed.calls.length, 0);
  assert.equal(resumed.ctx.DB.log.quiz.length, 1);
});

for (const rating of [1, 2, 3]) {
  test('回炉最终评分 ' + rating + '：沿用对应评分，重复点击不重复结算', () => {
    const rt = quizRuntime(); rt.start(); rt.rate(0); rt.next(); rt.rate(rating);
    rt.ctx.doQuizRate(rating);
    assert.deepEqual(rt.calls, [['a', rating]]);
    assert.equal(rt.ctx.DB.log.revlogs.length, 2);
    assert.equal(rt.ctx.DB.log.quiz[0].total, 1);
    assert.equal(rt.ctx.DB.log.quiz[0].retryCount, 1);
    assert.equal(rt.ctx.DB.log.quiz[0].reportVersion, 2);
  });
}

test('错题最后一次回炉：评分后仍可选择补卡，点击结束后才生成报告', () => {
  const rt = quizRuntime(); rt.start();
  rt.ctx.currentModule = 'wrong'; rt.ctx.quiz.mode = 'wrong';
  rt.ctx.DB.wrongs = { a: { q: '测试夹具', a: '参考内容', linked: ['b'], state: 'review', due: rt.ctx.Date.now() + 86400000 } };
  rt.ctx.markCardDueNow = c => { c.due = rt.ctx.Date.now(); return true; };
  rt.ctx.quiz.qs[0].revealed = true;
  rt.ctx.doQuizWrongRate(0); rt.next();
  rt.ctx.quiz.qs[1].revealed = true;
  rt.ctx.doQuizWrongRate(0);
  rt.ctx.renderQuizWrongCardQuestion = () => {};
  rt.ctx.renderQuiz();
  assert.equal(rt.ctx.quiz.report, null);
  rt.ctx.repairAdd = (ids,wid,rating) => {
    assert.equal(wid,'a');
    assert.equal(rating,0);
    return {queued: [...ids], already: []};
  };
  rt.ctx.quizActiveAdd = () => assert.fail('错题自测不写长期重点');
  rt.ctx.doQuizWrongPick('b');
  assert.equal(rt.ctx.quiz.qs[1].picks.b, true);
  rt.ctx.endQuiz();
  assert.equal(rt.ctx.quiz.report.total, 1);
  assert.deepEqual(clean(rt.ctx.quiz.report.linked), ['b']);
  assert.equal(rt.calls.length, 0);
  assert.equal(rt.ctx.DB.log.revlogs.length, 0);
});

// sched.mjs（既有「提前复习」接口）在浏览器里共享 config.mjs 的 DAY/dayStart 与 fsrs-core 的函数；
// 单测同样注入全局后再动态加载——与 tests/sched.test.mjs 同款。
globalThis.DAY = 86400000;
globalThis.dayStart = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
Object.assign(globalThis, {
  fsrsInitStability, fsrsInitDifficulty, fsrsShortTermStability, fsrsRetention,
  fsrsDifficulty, fsrsLapseStability, fsrsSuccessStability, fsrsInterval
});
const { markCardDueNow } = await import('../src/sched.mjs');

const NOW = Date.now(); // 以当前时间为基准，「未到期 / 已到期」判定在任何运行时刻都稳定

// 注入确定性随机源：循环取序列（用于可复现地验证随机出题）
function seqRnd(seq) {
  let i = 0;
  return function () { const v = seq[i % seq.length]; i++; return v; };
}
function mkEntry(id, cat, diff, mastery) {
  return { id: id, cat: cat, diff: diff, mastery: mastery, label: 'L-' + id, prompt: 'P-' + id };
}
// 8 张候选：4 张「经济学」/4 张「统计学」，难度＝知识卡难度标签 ★1–5，掌握度 10–80
const ENTRIES = [
  mkEntry('e1', '经济学', 1, 10), mkEntry('e2', '经济学', 2, 30),
  mkEntry('e3', '经济学', 5, 50), mkEntry('e4', '经济学', 4, 80),
  mkEntry('s1', '统计学', 2, 20), mkEntry('s2', '统计学', 5, 40),
  mkEntry('s3', '统计学', 3, 60), mkEntry('s4', '统计学', 4, 70)
];

test('常量与默认配置（阈值/边界对外可见；难度＝知识卡星标 ★1–5）', () => {
  assert.equal(sandbox.QUIZ_WEAK_ACC, 60, '表现差阈值必须是 60%');
  assert.equal(sandbox.QUIZ_MAX_COUNT, 50);
  assert.equal(sandbox.QUIZ_DEFAULT_COUNT, 10);
  assert.equal(sandbox.QUIZ_DIFF_MIN, 1, '难度维度下限＝★1');
  assert.equal(sandbox.QUIZ_DIFF_MAX, 5, '难度维度上限＝★5（知识卡难度标签，不再是 FSRS D 的 1–10）');
  assert.equal(sandbox.QUIZ_DEFAULT_DIFF, 3, '没有星标标记的卡按缺省 ★3 计（与 learn.mjs 的 metaOf 缺省一致）');
  assert.equal(sandbox.QUIZ_UNCATED, '未关联');
  assert.deepEqual(clean(sandbox.quizDefaultConfig()), { count: 10, cats: [], diff: [1, 5], mastery: [0, 100] });
});

test('配置净化：四维边界校验（越界夹取 / 非法回落 / 上下限自动交换）', () => {
  const S = (r, allCats) => clean(sandbox.quizSanitizeConfig(r, allCats));

  // 默认与非法输入
  assert.deepEqual(S(undefined), { count: 10, cats: [], diff: [1, 5], mastery: [0, 100] });
  assert.deepEqual(S(null), { count: 10, cats: [], diff: [1, 5], mastery: [0, 100] });
  assert.deepEqual(S({}), { count: 10, cats: [], diff: [1, 5], mastery: [0, 100] });
  assert.deepEqual(S('nonsense'), { count: 10, cats: [], diff: [1, 5], mastery: [0, 100] });

  // 数量 1–50，非法值回落默认 10，小数四舍五入
  assert.equal(S({ count: 0 }).count, 1);
  assert.equal(S({ count: -5 }).count, 1);
  assert.equal(S({ count: 999 }).count, 50);
  assert.equal(S({ count: 12.4 }).count, 12);
  assert.equal(S({ count: 'abc' }).count, 10);
  assert.equal(S({ count: NaN }).count, 10);
  assert.equal(S({ count: 3 }).count, 3);

  // 难度 ★1–★5（知识卡难度标签；旧存档的 FSRS D 口径区间按夹取迁移）
  assert.deepEqual(S({ diff: [3, 99] }).diff, [3, 5]);
  assert.deepEqual(S({ diff: [-5, 4] }).diff, [1, 4]);
  assert.deepEqual(S({ diff: [8, 2] }).diff, [2, 5], '下限大于上限：先各自夹取再交换');
  assert.deepEqual(S({ diff: [null, undefined] }).diff, [1, 5]);
  assert.deepEqual(S({ diff: 'x' }).diff, [1, 5]);

  // 掌握度 0–100
  assert.deepEqual(S({ mastery: [-20, 300] }).mastery, [0, 100]);
  assert.deepEqual(S({ mastery: [70, 30] }).mastery, [30, 70]);
  assert.deepEqual(S({ mastery: [55, 55] }).mastery, [55, 55]);

  // 章节：未知章节丢弃、重复去重、非字符串丢弃；不给 allCats 时只做类型/去重校验
  const all = ['经济学', '统计学'];
  assert.deepEqual(S({ cats: ['经济学', '不存在', '经济学', 7, null, '统计学'] }, all).cats, ['经济学', '统计学']);
  assert.deepEqual(S({ cats: ['经济学', '不存在'] }).cats, ['经济学', '不存在']);
  assert.deepEqual(S({ cats: '经济学' }).cats, []);

  // 四维一起越界
  assert.deepEqual(S({ count: 100, cats: ['经济学'], diff: [0, 12], mastery: [-1, 101] }, all),
    { count: 50, cats: ['经济学'], diff: [1, 5], mastery: [0, 100] });
});

test('旧配置迁移（读取侧）：FSRS D 口径的旧区间夹取到星标域，逆序交换与缺失兜底保持', () => {
  const S = (r) => clean(sandbox.quizSanitizeConfig(r, []));

  assert.deepEqual(S({ diff: [1, 10] }).diff, [1, 5], '旧默认 [1,10] → [1,5]');
  assert.deepEqual(S({ diff: [3, 7] }).diff, [3, 5], '旧自定义 [3,7] → [3,5]');
  assert.deepEqual(S({ diff: [10, 1] }).diff, [1, 5], '逆序旧区间：夹取后仍保证下限 ≤ 上限');
  assert.deepEqual(S({ diff: [2, 6] }).diff, [2, 5]);
  assert.deepEqual(S({ diff: [4, 4] }).diff, [4, 4], '区间内的星标区间原样保留');
  assert.deepEqual(S({ diff: [] }).diff, [1, 5], '缺失兜底 [1,5]');
  assert.deepEqual(S({ count: 3, cats: ['极限'], diff: [1, 10] }).cats, ['极限']);

  // 迁移是「夹取」不是「按比例缩放」：考查端点本身（★1–5 仍是原值）
  assert.deepEqual(S({ diff: [1, 5] }).diff, [1, 5], '已是星标口径的配置是不动点');
});

test('quizClampNum / quizSanitizeRange 基本行为', () => {
  assert.equal(sandbox.quizClampNum(5, 1, 10, 3), 5);
  assert.equal(sandbox.quizClampNum(0, 1, 10, 3), 1);
  assert.equal(sandbox.quizClampNum(11, 1, 10, 3), 10);
  assert.equal(sandbox.quizClampNum('7', 1, 10, 3), 7);
  assert.equal(sandbox.quizClampNum('x', 1, 10, 3), 3);
  assert.deepEqual(clean(sandbox.quizSanitizeRange([2, 5], 1, 10, [1, 10])), [2, 5]);
  assert.deepEqual(clean(sandbox.quizSanitizeRange([2], 1, 10, [4, 6])), [2, 6]);

  // 星标域（1–5）同款行为：小数保留（配置面板步长 1，但手输小数不丢）
  assert.equal(sandbox.quizClampNum(0, 1, 5, 3), 1);
  assert.equal(sandbox.quizClampNum(9, 1, 5, 3), 5);
  assert.deepEqual(clean(sandbox.quizSanitizeRange([2.5, 4.5], 1, 5, [1, 5])), [2.5, 4.5]);
  assert.deepEqual(clean(sandbox.quizSanitizeRange([6, 0], 1, 5, [1, 5])), [1, 5]);
});

test('quizStarNorm 与浏览页 starText 同口径（同一张卡在筛选与徽标上的星标一致）', () => {
  // 对拍基准＝src/learn.mjs 的显示口径，逐字复制（先源码正则确认它没变，再逐值对拍）：
  //   n = Math.max(1, Math.min(5, Math.round(n) || 3))
  const learnSrc = fs.readFileSync(path.join(root, 'src/learn.mjs'), 'utf8');
  assert.ok(/n = Math\.max\(1, Math\.min\(5, Math\.round\(n\) \|\| 3\)\);/.test(learnSrc),
    'learn.mjs 的 starText 取整/夹取规则未变（本次不改 learn.mjs，仅作对拍基准）');
  const starN = (n) => Math.max(1, Math.min(5, Math.round(n) || 3));

  const values = [undefined, null, NaN, 'x', 0, 0.4, 1, 1.4, 2.5, 2.6, 3, 3.5, 4.9, 5, 6, 9, -3, '4'];
  values.forEach((v) => {
    assert.equal(sandbox.quizStarNorm(v), starN(v), 'quizStarNorm(' + String(v) + ') 与 starText 口径不一致');
  });

  // 边界语义单独钉死：0 / 0.4 是「没打星标」的缺省 ★3，6 夹到 ★5，小数四舍五入
  assert.equal(sandbox.quizStarNorm(0), 3);
  assert.equal(sandbox.quizStarNorm(0.4), 3);
  assert.equal(sandbox.quizStarNorm(6), 5);
  assert.equal(sandbox.quizStarNorm(2.5), 3);
  assert.equal(sandbox.quizStarNorm(1.4), 1);
});

test('候选筛选：章节 / 难度标签（★1–★5）/ 掌握度三段都命中才留在池子里', () => {
  const cfg = (c) => sandbox.quizSanitizeConfig(c, []);
  const ids = (c) => Array.from(sandbox.quizFilterEntries(ENTRIES, cfg(c))).map((e) => e.id);
  const idsOf = (list, c) => Array.from(sandbox.quizFilterEntries(list, cfg(c))).map((e) => e.id);

  assert.equal(ids({ count: 8 }).length, 8, '默认范围（空章节=全部）覆盖所有候选');
  assert.deepEqual(ids({ count: 8, cats: ['经济学'] }), ['e1', 'e2', 'e3', 'e4']);
  assert.deepEqual(ids({ count: 8, cats: ['经济学', '统计学'] }).length, 8);
  assert.deepEqual(ids({ count: 8, diff: [5, 5] }), ['e3', 's2'], '难度区间含端点');
  assert.deepEqual(ids({ count: 8, mastery: [50, 70] }), ['e3', 's3', 's4'], '掌握度区间含端点');
  assert.deepEqual(ids({ count: 8, cats: ['统计学'], diff: [4, 5], mastery: [40, 70] }), ['s2', 's4'], '章节+难度+掌握度三段组合');
  assert.deepEqual(ids({ count: 8, cats: ['统计学'], diff: [1, 2] }), ['s1']);

  // ★1–★5 逐档命中集合（星标口径全覆盖：难度维度取卡片星标 metaOf(id)[0]）
  assert.deepEqual([1, 2, 3, 4, 5].map((s) => [s, ids({ count: 8, diff: [s, s] })]), [
    [1, ['e1']],
    [2, ['e2', 's1']],
    [3, ['s3']],
    [4, ['e4', 's4']],
    [5, ['e3', 's2']]
  ]);
  assert.equal(ids({ count: 8, diff: [1, 5] }).length, 8, '全星标区间覆盖所有候选');

  // 缺 diff 的候选按缺省 ★3 参与筛选（与 learn.mjs metaOf 缺省一致）
  const noStar = [{ id: 'x1', cat: '经济学', mastery: 0 }];
  assert.deepEqual(idsOf(noStar, { diff: [3, 3] }), ['x1'], '没有星标标记 → 缺省 ★3 命中');
  assert.deepEqual(idsOf(noStar, { diff: [1, 2] }), []);
  assert.deepEqual(idsOf(noStar, { diff: [4, 5] }), []);

  // 边界：0 → 缺省 ★3、6 → 夹到 ★5、小数四舍五入（与浏览页 starText 同规则）
  const edge = [
    { id: 'b0', cat: '经济学', mastery: 0, diff: 0 },
    { id: 'b6', cat: '经济学', mastery: 0, diff: 6 },
    { id: 'b25', cat: '经济学', mastery: 0, diff: 2.5 },
    { id: 'b14', cat: '经济学', mastery: 0, diff: 1.4 }
  ];
  assert.deepEqual(idsOf(edge, { diff: [3, 3] }), ['b0', 'b25']);
  assert.deepEqual(idsOf(edge, { diff: [5, 5] }), ['b6'], '超出 5 的脏值夹到 ★5 而不是被静默排除');
  assert.deepEqual(idsOf(edge, { diff: [1, 1] }), ['b14']);

  // 脏数据不炸：无 id 的候选直接丢弃
  assert.deepEqual(Array.from(sandbox.quizFilterEntries([{ cat: '经济学' }, null, ENTRIES[0]], cfg({}))).map((e) => e.id), ['e1']);
  assert.deepEqual(Array.from(sandbox.quizFilterEntries(null, cfg({}))), []);
});

test('难度维度＝卡片星标：metaOf 缺省链 → 筛选命中（与浏览页星标筛选同源）', () => {
  // 形如 data/math3.js 的 META：`gx01: [3, '概念·反函数']`；缺省行与 src/learn.mjs:182 一致
  const META = { k1: [2, '方法·需求定理'] };
  const metaOf = (id) => META[id] || [3, '综合计算与应用'];
  const data = [
    { id: 'k1', cat: '经济学', title: '需求定理', back: 'F1' },
    { id: 'k2', cat: '经济学', title: '供给定理', back: 'F2' }
  ];
  const entries = sandbox.quizCardCandidates(data, () => 50, (id) => metaOf(id)[0]);
  const cfg = (c) => sandbox.quizSanitizeConfig(c, []);
  const hit = (c) => clean(Array.from(sandbox.quizFilterEntries(entries, cfg(c))).map((e) => e.id));

  assert.deepEqual(hit({ diff: [2, 2] }), ['k1']);
  assert.deepEqual(hit({ diff: [3, 3] }), ['k2'], '无星标标记的卡按缺省 ★3 命中');
  assert.deepEqual(hit({ diff: [4, 5] }), []);
  assert.deepEqual(hit({ diff: [1, 5] }), ['k1', 'k2']);
});

test('错题候选（纯）：只留筛选元数据；章节 / 星标由关联知识点映射', () => {
  const data = [
    { id: 'k1', cat: '经济学', title: '需求定理' },
    { id: 'k2', cat: '统计学', title: '大数定律' }
  ];
  const wrongs = {
    w1: { q: '题一', a: '解一', linked: ['k1'] },
    w2: { q: '题二', a: '解二', linked: ['k2'] },
    w3: { q: '题三', a: '解三', linked: [] },
    w4: { q: '题四', a: '解四', linked: ['missing'] }
  };
  const out = clean(sandbox.quizWrongCardCandidates(
    wrongs, data,
    (id) => ({ w1: 10, w2: 20, w3: 30, w4: 40 })[id] || 0,
    (id) => ({ k1: 2, k2: 4 })[id]
  ));
  assert.deepEqual(out.map((e) => e.id), ['w1', 'w2', 'w3', 'w4']);
  assert.equal(out[0].cat, '经济学');
  assert.equal(out[0].diff, 2);
  assert.equal(out[0].mastery, 10);
  assert.equal(out[1].cat, '统计学');
  assert.equal(out[1].diff, 4);
  assert.equal(out[2].cat, '未关联');
  assert.equal(out[2].diff, 3);
  assert.equal(out[3].cat, '未关联');
  assert.equal(out[3].diff, 3);
  assert.equal(out[0].label, undefined, '不再预生成解析选项');
  assert.equal(out[0].prompt, undefined, '不再预生成题面');
  assert.equal(out[0].predicted, undefined);
  assert.deepEqual(clean(sandbox.quizWrongCardCandidates(null, data, null, null)), []);
});

test('错题回炉清单：不会 / 思路错两档都回炉，算错 / 会做对不回炉', () => {
  const answers = [
    { id: 'a', r: 0 }, { id: 'b', r: 1 }, { id: 'c', r: 2 }, { id: 'd', r: 3 },
    { id: 'a', r: 1 }, { id: 'e' }
  ];
  assert.deepEqual(clean(sandbox.quizWrongRequeueIds(answers)), ['a', 'b']);
  assert.deepEqual(clean(sandbox.quizWrongRequeueIds([])), []);
  assert.deepEqual(clean(sandbox.quizWrongRequeueIds(null)), []);
});

test('错题报告：完全做对率 / 四档分布 / 章节表现 / 回炉清单 / 重试不计入原题', () => {
  const answers = [
    { id: 'w1', cat: '经济学', r: 0, ms: 20000 },
    { id: 'w2', cat: '经济学', r: 3, ms: 40000 },
    { id: 'w3', cat: '统计学', r: 2, ms: 30000 },
    { id: 'w4', cat: '统计学', r: 1, ms: 10000 },
    { id: 'w1', cat: '经济学', r: 3, ms: 15000, retry: true }
  ];
  const rep = clean(sandbox.quizBuildWrongCardReport({ mode: 'wrong', answers: answers, ms: 115000 }));
  assert.equal(rep.mode, 'wrong');
  assert.equal(rep.total, 4, '重试不计入原题分母');
  assert.equal(rep.correct, 1, '只有「会做对」算完全做对');
  assert.equal(rep.pct, 25);
  assert.equal(rep.verdict, '待加强');
  assert.deepEqual(rep.counts, { noIdea: 1, wrongIdea: 1, calc: 1, done: 1 });
  assert.equal(rep.retryCount, 1);
  assert.deepEqual(rep.byCat, [
    { cat: '经济学', n: 2, ok: 1, pct: 50 },
    { cat: '统计学', n: 2, ok: 0, pct: 0 }
  ]);
  assert.deepEqual(rep.weakIds, ['w1', 'w4']);
  assert.equal(rep.ms, 115000);
  assert.equal(rep.msAvg, 28750);

  const empty = clean(sandbox.quizBuildWrongCardReport({ answers: [], ms: 0 }));
  assert.equal(empty.total, 0);
  assert.equal(empty.pct, 0);
  assert.equal(empty.verdict, '—');
  assert.deepEqual(empty.weakIds, []);
  assert.deepEqual(empty.byCat, []);
});

test('错题自测端到端（纯函数链路）：配置 → 抽卡 → 四档自评 → 报告', () => {
  const cfg = sandbox.quizSanitizeConfig({ count: 2, cats: ['经济学'], diff: [1, 5], mastery: [0, 100] }, []);
  const entries = clean(sandbox.quizWrongCardCandidates(
    { w1: { linked: ['k1'] }, w2: { linked: ['k1'] }, w3: { linked: ['k2'] } },
    [{ id: 'k1', cat: '经济学' }, { id: 'k2', cat: '统计学' }],
    () => 0,
    (id) => id === 'k1' ? 2 : 4
  ));
  const built = clean(sandbox.quizBuildCardQueue(entries, cfg, seqRnd([0.1, 0.9, 0.4])));
  assert.equal(built.qs.length, 2);
  assert.deepEqual(built.qs.map((q) => q.cat), ['经济学', '经济学']);

  const answers = built.qs.map((q, i) => ({ id: q.id, cat: q.cat, r: i === 0 ? 0 : 3, ms: 1000 }));
  const rep = clean(sandbox.quizBuildWrongCardReport({ mode: 'wrong', answers: answers, ms: 2000 }));
  assert.equal(rep.total, 2);
  assert.equal(rep.correct, 1);
  assert.deepEqual(rep.weakIds, [built.qs[0].id]);
});

test('知识卡候选（纯）：只留筛选元数据，题面 / 答案不预生成；难度取卡片星标', () => {
  const data = [
    { id: 'k1', cat: '经济学', title: '需求定理', front: '问一', back: '公式一' },
    { id: 'k2', cat: '统计学', title: '大数定律', front: '问二', back: '公式二' }
  ];
  const out = clean(sandbox.quizCardCandidates(data, (id) => id === 'k1' ? 33 : 0, (id) => id === 'k1' ? 2 : undefined));
  assert.equal(out[0].label, undefined, '不再预生成 title 选项');
  assert.equal(out[0].prompt, undefined, '不再把 back 当题面');
  assert.equal(out[0].diff, 2, '难度＝卡片星标 metaOf(id)[0]（不再读排期卡的 FSRS D）');
  assert.equal(out[0].mastery, 33);
  assert.equal(out[1].diff, 3, '没有星标标记 → 缺省 ★3');
  assert.deepEqual(clean(sandbox.quizCardCandidates(null, null, null)), []);

  // 星标回调缺失（老调用方）→ 全部按缺省 ★3，不抛错
  const fallback = clean(sandbox.quizCardCandidates(data, () => 0, () => 0));
  assert.deepEqual(fallback.map((e) => e.diff), [3, 3]);
});

test('卡片自测组队：只抽卡、不生成选项；四维筛选与数量上限生效', () => {
  const cfg = (c) => sandbox.quizSanitizeConfig(c, []);
  const built = clean(sandbox.quizBuildCardQueue(ENTRIES, cfg({ count: 3 }), seqRnd([0.1, 0.9, 0.4, 0.7])));
  assert.equal(built.qs.length, 3);
  built.qs.forEach((q) => {
    assert.ok(q.id);
    assert.equal(q.opts, undefined, '卡片自测没有选项');
    assert.equal(q.label, undefined);
    assert.equal(q.prompt, undefined, '题面由 buildQuestion() 在渲染时生成');
  });

  const onlyEcon = clean(sandbox.quizBuildCardQueue(ENTRIES, cfg({ count: 10, cats: ['经济学'] }), Math.random));
  assert.deepEqual(onlyEcon.qs.map((q) => q.cat), ['经济学', '经济学', '经济学', '经济学']);

  const one = clean(sandbox.quizBuildCardQueue([ENTRIES[0]], cfg({ count: 10 }), Math.random));
  assert.equal(one.qs.length, 1);
  assert.equal(one.poolSize, 1);
  assert.equal(one.totalSize, 1);

  assert.deepEqual(clean(sandbox.quizBuildCardQueue(null, cfg({}), Math.random)).qs, []);
});

test('卡片自测弱项：只有 Again 档入重点队列（Hard / Good / Easy 只记报告）', () => {
  const answers = [
    { id: 'a', r: 0 }, { id: 'b', r: 1 }, { id: 'c', r: 2 }, { id: 'd', r: 3 },
    { id: 'a', r: 0 }, { id: 'e' }
  ];
  assert.deepEqual(clean(sandbox.quizAgainIds(answers)), ['a']);
  assert.deepEqual(clean(sandbox.quizAgainIds([])), []);
  assert.deepEqual(clean(sandbox.quizAgainIds(null)), []);
});

test('卡片自测报告：自评回忆率 / 四档分布 / 章节表现 / Again 清单', () => {
  const answers = [
    { id: 'e1', cat: '经济学', r: 0, ms: 20000 },
    { id: 'e2', cat: '经济学', r: 2, ms: 40000 },
    { id: 's1', cat: '统计学', r: 3, ms: 30000 },
    { id: 's2', cat: '统计学', r: 1, ms: 10000 }
  ];
  const rep = clean(sandbox.quizBuildCardReport({ mode: 'cards', answers: answers, ms: 100000 }));
  assert.equal(rep.mode, 'cards');
  assert.equal(rep.total, 4);
  assert.equal(rep.correct, 2, '良好 + 简单记为回忆起');
  assert.equal(rep.pct, 50);
  assert.equal(rep.verdict, '待加强');
  assert.deepEqual(rep.counts, { again: 1, hard: 1, good: 1, easy: 1 });
  assert.deepEqual(rep.byCat, [
    { cat: '经济学', n: 2, ok: 1, pct: 50 },
    { cat: '统计学', n: 2, ok: 1, pct: 50 }
  ]);
  assert.deepEqual(rep.weakIds, ['e1'], '只有 Again');
  assert.equal(rep.ms, 100000);
  assert.equal(rep.msAvg, 25000);

  const empty = clean(sandbox.quizBuildCardReport({ answers: [], ms: 0 }));
  assert.equal(empty.total, 0);
  assert.equal(empty.pct, 0);
  assert.equal(empty.verdict, '—');
  assert.deepEqual(empty.weakIds, []);
  assert.deepEqual(empty.byCat, []);
});

test('Again → 重点队列：新加入 / 已在队列 / 无效 id 三态', () => {
  const have = { b: 1 };
  const res = clean(sandbox.quizEnqueueActive(['a', 'b', 'missing'], (id) => {
    if (id === 'missing') return false;
    if (have[id]) return 'already';
    have[id] = 1;
    return true;
  }));
  assert.deepEqual(res.queued, ['a']);
  assert.deepEqual(res.already, ['b']);
  assert.deepEqual(res.skipped, ['missing']);
  assert.deepEqual(clean(sandbox.quizEnqueueActive(null, () => true)), { queued: [], already: [], skipped: [] });
});

test('统计聚合：自测次数 / 题数 / 正确率 / 用时 / 表现差入队（含来源分类与窗口过滤）', () => {
  const recs = [
    { t: 1000, mode: 'cards', total: 10, correct: 8, pct: 80, ms: 600000, weak: ['a'], queued: ['a'] },
    { t: 3000, mode: 'wrong', total: 5, correct: 1, pct: 20, ms: 300000, weak: ['b', 'c'], queued: ['b'] },
    { t: 2000, mode: 'cards', total: 4, correct: 4, pct: 100, ms: 120000, weak: [], queued: [] }
  ];
  const all = clean(sandbox.quizLogStats(recs, 0));
  assert.equal(all.n, 3);
  assert.equal(all.totalQ, 19);
  assert.equal(all.correctQ, 13);
  assert.equal(all.acc, 68);
  assert.equal(all.ms, 1020000);
  assert.equal(all.msAvg, 53684);
  assert.equal(all.weak, 3);
  assert.equal(all.queued, 2);
  assert.deepEqual(all.list.map((r) => r.t), [1000, 2000, 3000], '按时间升序');
  assert.equal(all.last.t, 3000);
  assert.equal(all.byMode.cards.n, 2);
  assert.equal(all.byMode.cards.total, 14);
  assert.equal(all.byMode.cards.correct, 12);
  assert.equal(all.byMode.cards.ms, 720000);
  assert.equal(all.byMode.wrong.n, 1);
  assert.equal(all.byMode.wrong.total, 5);

  // 窗口过滤（学习报告的日/周/月/年口径复用）
  const win = clean(sandbox.quizLogStats(recs, 2500));
  assert.equal(win.n, 1);
  assert.equal(win.totalQ, 5);
  assert.equal(win.byMode.wrong.n, 1);

  // 脏数据与空输入
  assert.equal(clean(sandbox.quizLogStats([null, { mode: 'cards' }, { t: NaN }, recs[0]], 0)).n, 1);
  const empty = clean(sandbox.quizLogStats([], 0));
  assert.equal(empty.n, 0);
  assert.equal(empty.acc, null);
  assert.equal(empty.msAvg, 0);
  assert.equal(empty.last, null);
  assert.equal(clean(sandbox.quizLogStats(null, 0)).n, 0);
});

test('错题自测表现差 → 入队：走既有「提前复习」接口（markCardDueNow），只提前到期时间', () => {
  const mkCard = (extra) => Object.assign({
    state: 'review', step: 0, reps: 5, ivl: 21, lapses: 2, grad: 1, diff: 6.4, stab: 42.5,
    fsrsInit: 1, due: NOW + 21 * 86400000, lastR: NOW - 3 * 86400000, hist: [1, 2, 3], linked: ['k1']
  }, extra || {});
  const future = mkCard({});
  const fresh = mkCard({ state: 'new', due: 0, stab: 0, lastR: 0 });
  const overdue = mkCard({ due: NOW - 86400000 });
  const table = { due1: future, fresh1: fresh, overdue1: overdue };
  const before = { due1: JSON.stringify(future), fresh1: JSON.stringify(fresh), overdue1: JSON.stringify(overdue) };

  // 表现差清单里混入不存在的 id：不能崩，计入 skipped
  const res = clean(sandbox.quizEnqueue(['due1', 'fresh1', 'overdue1', 'missing'], (id) => table[id], markCardDueNow));

  assert.deepEqual(res.queued, ['due1'], '只有「已排期且未到期」的卡需要提前');
  assert.deepEqual(res.skipped, ['fresh1', 'overdue1', 'missing'], '新卡/已到期/不存在 → 无需提前');

  // 到期时间被提前到现在；其余记忆字段逐字节不变
  assert.ok(future.due <= Date.now(), '到期时间提前到现在');
  assert.equal(JSON.stringify(fresh), before.fresh1, '新卡一个字段都不写');
  assert.equal(JSON.stringify(overdue), before.overdue1, '已到期卡一个字段都不写');
  const after = JSON.parse(JSON.stringify(future));
  const pre = JSON.parse(before.due1);
  delete after.due; delete pre.due;
  assert.deepEqual(after, pre, '除 due 外 13 个字段逐项不变（不重置记忆历史）');
  assert.deepEqual(after.hist, [1, 2, 3]);
  assert.deepEqual(after.linked, ['k1']);

  // 接口自身幂等：同一张卡再入队一次不重复改动、也不报错
  const again = clean(sandbox.quizEnqueue(['due1'], (id) => table[id], markCardDueNow));
  assert.deepEqual(again.queued, [], '已提前到期的卡第二次调用不再改动（幂等）');
  assert.deepEqual(again.skipped, ['due1']);
});

test('源码契约：quiz.mjs 不能出现 export（不在构建 STRIP 集合内），也不自行写 due', () => {
  const buildSrc = fs.readFileSync(path.join(root, 'tools/build.mjs'), 'utf8');
  const m = buildSrc.match(/STRIP\s*=\s*new Set\(\[([\s\S]*?)\]\)/);
  const strippedList = m ? m[1] : '';
  const isStripped = /['"]quiz\.mjs['"]/.test(strippedList);
  if (!isStripped) {
    assert.ok(!/^[ \t]*export[ \t]/m.test(src),
      'quiz.mjs 不在 tools/build.mjs 的 STRIP 集合内：出现 export 会让浏览器端 app.js 直接 SyntaxError');
  }
  assert.ok(!/\.due\s*=[^=]/.test(src),
    'quiz.mjs 不得自行改到期时间：提前复习只能用 sched.mjs 的 markCardDueNow');
  // T244：用户裁定「再来一次」要真记账；T245：改为「回炉完成后按最终结果结算一次」。
  // applyRating 只允许出现在 settleQuizCard 里（一次结算），不能散落在评分路径上。
  assert.ok(/function settleQuizCard/.test(src), '自测结算必须收敛到 settleQuizCard');
  assert.equal((src.match(/applyRating\s*\(/g) || []).length, 1, 'applyRating 只允许在结算函数里调用一次');
  assert.ok(/pushRevlog\s*\(/.test(src), '再来一次与回炉结算都必须写评分日志');
  assert.ok(/rr === 0/.test(src), '只有「再来一次」这一档能触发回炉');
  assert.ok(/markCardDueNow/.test(src), '入队必须调用既有「提前复习」接口');
  assert.ok(src.indexOf(BEGIN) >= 0 && src.indexOf(END) > src.indexOf(BEGIN), '标记块必须保留（单测靠它抽取）');

  // 难度口径契约：筛选依据是知识卡星标（★1–★5），不得再声称 FSRS 记忆难度 D 是筛选依据
  assert.ok(/QUIZ_DIFF_MIN = 1;/.test(src) && /QUIZ_DIFF_MAX = 5;/.test(src), '难度值域必须是星标 1–5');
  assert.ok(/metaOf\(id\)\[0\]/.test(src), '知识卡难度取 metaOf(id)[0]（卡片星标，与浏览页同源）');
  assert.ok(/知识卡难度标签（★1–★5，取自卡片星标）/.test(src), '配置面板提示必须写明星标口径');
  assert.ok(!/未进入排期的卡按默认 D=/.test(src), '旧的「FSRS 记忆难度 D」难度提示必须消失');
  assert.ok(/非 FSRS 记忆难度 D/.test(src), '报告口径必须注明「非 FSRS 记忆难度 D」');
  assert.ok(!/FSRS 记忆难度 D（1–10）/.test(src), '1–10 的 D 不得再作为筛选提示文案');

  // 两种卡片题头都必须显示难度与掌握度；旧 MCQ 题头已删除
  assert.ok(/function renderQuizCardQuestion\(/.test(src), '知识卡自测题头必须存在');
  assert.ok(/function renderQuizWrongCardQuestion\(/.test(src), '错题自测题头必须存在');
  assert.ok(!/function renderQuizQuestion\(/.test(src), '旧 MCQ 题头 renderQuizQuestion 已删除');
  const headRe = /难度 ' \+ starText\(quizStarNorm\(q\.diff\)\) \+ ' · 掌握 ' \+ Math\.round\(q\.mastery \|\| 0\) \+ '%'/g;
  assert.equal((src.match(headRe) || []).length, 2, '知识卡 / 错题两种题头都显示「难度 ★… · 掌握 x%」');
  assert.ok(/QUIZ_DEFAULT_DIFF = 3;/.test(src), '星标缺省值仍是 ★3（metaOf 缺省口径），与 t19 一致');
  assert.ok(!/quizFsrsD/.test(src), 'quizFsrsD 已整体删除：全文件不得残留定义或调用点');
  assert.ok(!/D=/.test(src), '题头不得再渲染任何 FSRS 记忆难度数值（D=…）');
  // 报告头的筛选口径行保留（它解释筛选依据，不是难度展示）
  assert.ok(/筛选范围：难度 ★/.test(src) && /非 FSRS 记忆难度 D/.test(src), '报告头筛选口径行必须保留');
});

test('新存储键写入口径：DB.log.quiz 与 DB.log.counts[日].q（记录上限 200）', () => {
  // 记录条数上限常量为 200：超出部分从头裁剪（防止 log 无限增长）
  assert.equal(sandbox.QUIZ_MAX_RECORDS, 200);
  // quizSaveRecord 依赖 DB/todayStr/saveDB，属浏览器侧适配层——这里只做源码级契约校验
  assert.ok(/DB\.log\.quiz/.test(src), '自测记录写入 DB.log.quiz');
  assert.ok(/counts\[t\]\.q/.test(src), '每日自测题数写入 DB.log.counts[日].q');
  assert.ok(/DB\.settings\.quizCfg|quizCfgStore/.test(src), '四维配置按来源持久化到 settings.quizCfg');
});
