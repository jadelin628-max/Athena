import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

// store.mjs 用标记块抽取偏好作用域纯函数（对应设置界面单科/全局分模块）
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'src/store.mjs'), 'utf8');
const BEGIN = '// ===== BEGIN TESTABLE pref scope helpers =====';
const END = '// ===== END TESTABLE pref scope helpers =====';
const a = src.indexOf(BEGIN);
const b = src.indexOf(END);
if (a < 0 || b < 0) throw new Error('store.mjs 缺少 pref scope helpers 标记块');
const block = src.slice(a + BEGIN.length, b);
const sandbox = { GOAL_DEFAULT: '考研', TARGET_S_DEFAULT: 90 };
vm.runInNewContext(
  block + '\nthis.prefDefaults = prefDefaults;\nthis.prefSanitizeGlobal = prefSanitizeGlobal;\nthis.prefResolveScope = prefResolveScope;\nthis.prefResolveValue = prefResolveValue;\nthis.PREF_OVERLAP_KEYS = PREF_OVERLAP_KEYS;\nthis.GLOBAL_PREFS_KEY = GLOBAL_PREFS_KEY;\nthis.CARD_BADGE_DEFS = CARD_BADGE_DEFS;\nthis.CARD_BADGE_KEYS = CARD_BADGE_KEYS;\nthis.CARD_BADGE_DEFAULT = CARD_BADGE_DEFAULT;\nthis.CARD_BADGE_MINIMAL = CARD_BADGE_MINIMAL;\nthis.sanitizeCardBadges = sanitizeCardBadges;\nthis.APPEARANCE_KEY = APPEARANCE_KEY;\nthis.STATS_TAG_DEFS = STATS_TAG_DEFS;\nthis.STATS_TAG_KEYS = STATS_TAG_KEYS;\nthis.STATS_TAG_DEFAULT = STATS_TAG_DEFAULT;\nthis.STATS_TAG_MINIMAL = STATS_TAG_MINIMAL;\nthis.sanitizeStatsTags = sanitizeStatsTags;\nthis.appearanceSanitize = appearanceSanitize;',
  sandbox
);
const prefDefaults = () => sandbox.prefDefaults();
const prefSanitizeGlobal = (r) => sandbox.prefSanitizeGlobal(r);
const prefResolveScope = (m, k) => sandbox.prefResolveScope(m, k);
const prefResolveValue = (k, s, g, m) => sandbox.prefResolveValue(k, s, g, m);

test('GLOBAL_PREFS_KEY 与 PREF_OVERLAP_KEYS', () => {
  assert.equal(sandbox.GLOBAL_PREFS_KEY, 'athena_global_prefs_v1');
  assert.deepEqual(Array.from(sandbox.PREF_OVERLAP_KEYS), [
    'goalTitle', 'examDate', 'dailyNew', 'queueOrder', 'importanceThreshold', 'fdr', 'bareRecall', 'targetS', 'targetLinkExam'
  ], 'T190 第 6 条：界面外观项不再参与本课/全局作用域');
});

test('T190 第 6 条：顶部数据条标签是独立白名单，外观偏好净化为单一全局值', () => {
  const keys = Array.from(sandbox.STATS_TAG_KEYS);
  const defs = Array.from(sandbox.STATS_TAG_DEFS);
  assert.equal(sandbox.APPEARANCE_KEY, 'athena_appearance_v1');
  assert.ok(keys.length >= 14, '可选数据比旧版六项明显增加：' + keys.length);
  assert.equal(defs.length, keys.length);
  defs.forEach((d) => assert.ok(d.key && d.label && d.tip, d.key + ' 三要素齐全'));
  ['active', 'avg', 'graduated', 'goal', 'wrongDue', 'todayWrong'].forEach((k) =>
    assert.ok(keys.indexOf(k) >= 0, '新增可选项 ' + k));
  const san = sandbox.sanitizeStatsTags;
  assert.deepEqual(Array.from(san(null)), Array.from(sandbox.STATS_TAG_DEFAULT), '没设过用默认');
  assert.deepEqual(Array.from(san([])), [], '一个都不显示也是合法选择');
  assert.deepEqual(Array.from(san(['due', 'due', 'nope', 7])), ['due'], '去重 + 白名单');
  const app = sandbox.appearanceSanitize({ cardBadges: ['cat'], statsTags: ['due'], theme: 'dark', immersive: true, junk: 1 });
  assert.equal(app.v, 1);
  assert.deepEqual(Array.from(app.cardBadges), ['cat']);
  assert.deepEqual(Array.from(app.statsTags), ['due']);
  assert.equal(app.theme, 'dark');
  assert.equal(app.immersive, true);
  assert.equal(app.sidebarCollapsed, false, '旧偏好默认展开');
  assert.equal(sandbox.appearanceSanitize({ sidebarCollapsed: true }).sidebarCollapsed, true);
  assert.equal(sandbox.appearanceSanitize({ sidebarCollapsed: 'true' }).sidebarCollapsed, false, '非法值不导致意外收起');
  assert.equal(app.junk, undefined, '未知字段不进外观偏好');
});

test('T189 第 3 条：卡面数据标签是可勾选的白名单，非法值与重复项被丢弃', () => {
  const keys = Array.from(sandbox.CARD_BADGE_KEYS);
  const defs = Array.from(sandbox.CARD_BADGE_DEFS);
  assert.equal(keys.length, 6, '六类可选数据：章节 / 队列 / 今日新学 / 掌握度 / 星级 / 间隔（提取任务已删除）');
  assert.ok(!keys.includes('scaffold'), '带支架徽标已下线');
  assert.equal(defs.length, keys.length, '每项都要有文案与说明');
  defs.forEach(function (d) {
    assert.ok(d.key && d.label && d.tip, '标签项三要素齐全');
    assert.ok(keys.indexOf(d.key) >= 0, d.key + ' 在白名单里');
  });
  const san = sandbox.sanitizeCardBadges;
  assert.deepEqual(Array.from(san(null)), keys, '没设过时默认全部显示（不改变既有行为）');
  assert.deepEqual(Array.from(san([])), [], '空数组合法：一个标签都不显示');
  assert.deepEqual(Array.from(san(['cat', 'cat', 'nope', 3, 'task'])), ['cat'], '去重 + 只认白名单字符串（task 已删除）');
  assert.deepEqual(Array.from(san(['scaffold', 'cat'])), ['cat'], '已删除的 scaffold 值被净化器丢弃');
  assert.deepEqual(Array.from(san('cat')), keys, '非数组回退默认');
  assert.deepEqual(Array.from(san(['star', 'sched'])), ['star', 'sched'], '顺序按用户勾选，不强制重排');
  assert.deepEqual(Array.from(sandbox.CARD_BADGE_MINIMAL), ['cat'], '精简预设只留章节');
  assert.deepEqual(Array.from(sandbox.CARD_BADGE_DEFAULT), keys, '全部显示预设等于白名单全集');
});

test('prefDefaults：学习偏好默认值', () => {
  const d = prefDefaults();
  assert.equal(d.goalTitle, '考研');
  assert.equal(d.examDate, '');
  assert.equal(d.dailyNew, 10);
  assert.equal(d.queueOrder, 'review');
  assert.equal(d.importanceThreshold, '4');
  assert.equal(d.fdr, 0.9);
  assert.equal(d.bareRecall, false);
  assert.equal(d.targetS, 90);
  assert.equal(d.targetLinkExam, true);
  assert.deepEqual(Array.from(d.cardBadges), Array.from(sandbox.CARD_BADGE_KEYS), '默认显示全部卡面标签');
});

test('importanceThreshold：本课 / 全局都认，非法值回退 4', () => {
  assert.equal(prefSanitizeGlobal({ importanceThreshold: '3' }).importanceThreshold, '3');
  assert.equal(prefSanitizeGlobal({ importanceThreshold: '0' }).importanceThreshold, '0');
  assert.equal(prefSanitizeGlobal({ importanceThreshold: '9' }).importanceThreshold, '4', '非法档位回退缺省');
  assert.equal(prefSanitizeGlobal({ importanceThreshold: 5 }).importanceThreshold, '4', '只认字符串档位');
  assert.equal(prefResolveValue('importanceThreshold', '5', '3', {}), '5', '默认本课');
  assert.equal(prefResolveValue('importanceThreshold', '5', '3', { importanceThreshold: 'global' }), '3', '切全局取全局值');
});

test('T189 第 3 条：卡面标签偏好走同一套本课/全局解析与净化', () => {
  const d = prefSanitizeGlobal({ cardBadges: ['cat', 'cat', 'unknown'] });
  assert.deepEqual(Array.from(d.cardBadges), ['cat'], '全局值落盘前被净化');
  assert.deepEqual(Array.from(prefSanitizeGlobal({ cardBadges: [] }).cardBadges), [], '全关也是合法选择');
  assert.deepEqual(Array.from(prefSanitizeGlobal({}).cardBadges), Array.from(sandbox.CARD_BADGE_KEYS));
  // 作用域：subject 用本课值，global 忽略本课值
  assert.deepEqual(Array.from(prefResolveValue('cardBadges', ['cat'], ['star'], {})), ['cat']);
  assert.deepEqual(Array.from(prefResolveValue('cardBadges', ['cat'], ['star'], { cardBadges: 'global' })), ['star']);
  assert.deepEqual(Array.from(prefResolveValue('cardBadges', null, null, {})), Array.from(sandbox.CARD_BADGE_KEYS));
});

test('prefResolveScope：缺省/非法一律 subject，显式 global 才全局', () => {
  assert.equal(prefResolveScope(null, 'dailyNew'), 'subject');
  assert.equal(prefResolveScope({}, 'dailyNew'), 'subject');
  assert.equal(prefResolveScope({ dailyNew: 'subject' }, 'dailyNew'), 'subject');
  assert.equal(prefResolveScope({ dailyNew: 'global' }, 'dailyNew'), 'global');
  assert.equal(prefResolveScope({ dailyNew: 'xxx' }, 'dailyNew'), 'subject');
});

test('T233：作用域随全局偏好共享，只有白名单键能进共享表', () => {
  const p = prefSanitizeGlobal({ scope: { dailyNew: 'global', fdr: 'subject', junk: 'global', examDate: 'x' } });
  assert.deepEqual(Array.from(Object.keys(p.scope)), ['dailyNew', 'fdr']);
  assert.equal(p.scope.dailyNew, 'global');
  assert.equal(p.scope.fdr, 'subject');
  assert.equal(prefSanitizeGlobal({}).scope && Object.keys(prefSanitizeGlobal({}).scope).length, 0, '缺省空表');
});

test('prefResolveValue：global 取全局；subject 取本课，缺失回退全局再默认', () => {
  // global 作用域：忽略本课值
  assert.equal(prefResolveValue('dailyNew', 3, 20, { dailyNew: 'global' }), 20);
  // subject 作用域：用本课值
  assert.equal(prefResolveValue('dailyNew', 3, 20, { dailyNew: 'subject' }), 3);
  // subject 但本课未设：回退全局（新科继承）
  assert.equal(prefResolveValue('dailyNew', null, 20, {}), 20);
  // 两边都空：默认
  assert.equal(prefResolveValue('dailyNew', null, null, {}), 10);
  // global 但全局未设：默认
  assert.equal(prefResolveValue('fdr', 0.95, null, { fdr: 'global' }), 0.9);
});

test('prefSanitizeGlobal：夹取与非法回退', () => {
  assert.equal(prefSanitizeGlobal(null).dailyNew, 10);
  assert.equal(prefSanitizeGlobal({ dailyNew: 999 }).dailyNew, 999);
  assert.equal(prefSanitizeGlobal({ dailyNew: 0 }).dailyNew, 0);
  assert.equal(prefSanitizeGlobal({ dailyNew: -1 }).dailyNew, 0);
  assert.equal(prefSanitizeGlobal({ fdr: 0.5 }).fdr, 0.9);
  assert.equal(prefSanitizeGlobal({ fdr: 0.95 }).fdr, 0.95);
  assert.equal(prefSanitizeGlobal({ examDate: 'bad' }).examDate, '');
  assert.equal(prefSanitizeGlobal({ examDate: '2026-12-25' }).examDate, '2026-12-25');
  assert.equal(prefSanitizeGlobal({ goalTitle: '  四六级  ' }).goalTitle, '四六级');
  assert.equal(prefSanitizeGlobal({ bareRecall: 1 }).bareRecall, true);
});

test('prefSanitizeGlobal：学习顺序 queueOrder 只认 new/review，缺省先复习', () => {
  assert.equal(prefSanitizeGlobal(null).queueOrder, 'review');
  assert.equal(prefSanitizeGlobal({ queueOrder: 'new' }).queueOrder, 'new');
  assert.equal(prefSanitizeGlobal({ queueOrder: 'review' }).queueOrder, 'review');
  // 大小写/任意字符串/非字符串一律回退默认（白名单，不猜）
  assert.equal(prefSanitizeGlobal({ queueOrder: 'NEW' }).queueOrder, 'review');
  assert.equal(prefSanitizeGlobal({ queueOrder: 'xx' }).queueOrder, 'review');
  assert.equal(prefSanitizeGlobal({ queueOrder: 1 }).queueOrder, 'review');
  // 解析口径：本课设 new + 本课作用域 → new；切全局 → 用全局值（未设即默认 review）
  assert.equal(prefResolveValue('queueOrder', 'new', 'review', {}), 'new');
  assert.equal(prefResolveValue('queueOrder', 'new', 'review', { queueOrder: 'global' }), 'review');
});
