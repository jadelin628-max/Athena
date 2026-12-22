// tests/queue-reseed.test.mjs —— 重点队列「按 REL 标签重算 + 随时触发」的回归守卫
//
// 覆盖：
//   ① 精简表形状：v=1 / scope=lite / 11 科都有 aQueue 与 relSig / 分数降序 / ≤40 KB
//   ② 11 科 relSig 与当前 data/*.js 的 REL 现算一致（标签一变即失效，可触发重算）
//   ③ 纯函数 queueFoundationCandidates：分数>0、按可信度截断、不硬凑到 24、无候选不预置
//   ④ 纯函数 queueReseedFoundation：relSig 变化重算、手动条目保留、只换 foundation、不改入参
//   ⑤ 运行时 activeQueueEnsure / activeQueueReseed：签名不一致自动重算、显式触发、旧缓存降级
//   ⑥ SOURCE_WEIGHT 四档顺序与数值、prioritizeActive / mergeQueues 既有行为一字不改
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  ACTIVE_KEY, activeOptoutSet, SOURCE_WEIGHT, FOUNDATION_SEED_LIMIT,
  queueIds, queueAdd, queueRemove, queueSubject, activeQueueSort, queueTopUpImportance,
  normSig, queueFoundationCandidates, queueReseedFoundation, queueReseedImportance, queueImportanceIds, queueDropSources,
  activeCandidateTable, activeQueueEnsure, activeQueueReseed,
  activeQueueRead, activeQueueSave, queueRelInDegree,
  prioritizeActive, mergeQueues
} from '../src/queues.mjs';
import { relSignature } from '../src/relations.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ACAD = ['math3', 'econ', 'stats', 'politics', 'en', 'xingce', 'shenlun', 'corp', 'inv', 'mon', 'fsa', 'acct'];
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function loadLite() {
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(read('data/link_candidates.js'), sb, { filename: 'link_candidates.js' });
  return sb.window.LINK_CANDIDATES;
}
function loadSubject(sid) {
  const sb = { window: { SUBJECTS: {} }, console, STRUCT: {} };
  vm.runInNewContext(read('data/' + sid + '.js'), sb, { filename: sid + '.js' });
  return sb.window.SUBJECTS[sid];
}

// 在受控的 window / localStorage 下运行含本地状态的运行时入口，跑完还原。
function withGlobals(lite, fn) {
  const savedWindow = globalThis.window;
  const savedLS = globalThis.localStorage;
  const mem = {};
  globalThis.window = { LINK_CANDIDATES: lite };
  globalThis.localStorage = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; }
  };
  try { return fn(mem); } finally {
    if (savedWindow === undefined) delete globalThis.window; else globalThis.window = savedWindow;
    if (savedLS === undefined) delete globalThis.localStorage; else globalThis.localStorage = savedLS;
  }
}

// ---------------- ① 精简表形状 ----------------

test('精简表：v=1 / scope=lite / 12 科学业类全覆盖 / 每科 aQueue 与 relSig 齐备', () => {
  const src = read('data/link_candidates.js');
  assert.match(src, /window\.LINK_CANDIDATES = \{"v":1/, '必须挂载同步全局且 v=1');
  assert.ok(!src.includes('reasons') && !src.includes('linkAudit') && !src.includes('tagFreqYear'),
    '精简表不得含审计长文本字段');
  assert.ok(Buffer.byteLength(src, 'utf8') <= 40 * 1024, '精简表 ≤40 KB');
  const lite = loadLite();
  assert.equal(lite.v, 1);
  assert.equal(lite.scope, 'lite');
  assert.deepEqual(Object.keys(lite.subjects).sort(), ACAD.slice().sort(), '恰好覆盖 12 科学业类');
  ACAD.forEach((sid) => {
    const m = lite.subjects[sid];
    assert.ok(Array.isArray(m.aQueue) && m.aQueue.length > 0, sid + ' 必须有候选');
    assert.match(m.relSig, /^r1:e\d+:n\d+:h[0-9a-f]{8}$/, sid + ' 必须有确定性 relSig');
    m.aQueue.forEach((x) => {
      assert.ok(Array.isArray(x) && typeof x[0] === 'string' && x[1] > 0, sid + ' 候选为 [id, score>0]');
    });
    assert.ok(m.aQueue.every((x, i, a) => i === 0 || a[i - 1][1] >= x[1]), sid + ' aQueue 按分数降序');
  });
  // 兼容既有消费端：question.mjs 的 linkCandidatesOf 与 wrong.mjs 的 suggestions
  assert.ok(lite.subjects.math3.suggestions && Object.keys(lite.subjects.math3.suggestions).length > 0,
    'math3 的 suggestions 仍同步可读');
});

// ---------------- ② relSig 与当前 REL 现算一致 ----------------

test('12 科 relSig 与 data/*.js 的 REL 现算一致（标签更新即可检测过期）', () => {
  const lite = loadLite();
  ACAD.forEach((sid) => {
    const sub = loadSubject(sid);
    const ids = sub.DATA.map((c) => c.id);
    assert.equal(relSignature(sub.REL || {}, ids), lite.subjects[sid].relSig, sid + ' relSig 应现算一致');
  });
  // 构造：改动一条边的 tag → 签名必须变化
  const sub = loadSubject('acct');
  const ids = sub.DATA.map((c) => c.id);
  const rel = JSON.parse(JSON.stringify(sub.REL || {}));
  const firstFrom = Object.keys(rel)[0];
  rel[firstFrom][0].tag = rel[firstFrom][0].tag === '前置' ? '同类' : '前置';
  assert.notEqual(relSignature(rel, ids), relSignature(sub.REL, ids), 'REL 标签一变签名即变');
});

// ---------------- ③ queueFoundationCandidates ----------------

test('queueFoundationCandidates：只认 score>0、按可信度截断、不补齐到 24', () => {
  assert.deepEqual(queueFoundationCandidates([]), [], '无候选不预置');
  assert.deepEqual(queueFoundationCandidates([['a', 0], ['b', -3], ['c', null]]), [], '零/负/空分数一律排除');
  const few = queueFoundationCandidates([['c', 6], ['a', 10], ['b', 8], ['d', 4], ['e', 2]]);
  assert.deepEqual(few, [['a', 10], ['b', 8], ['c', 6], ['d', 4], ['e', 2]],
    '小池全取并按分数降序，不硬凑到 24');
  assert.equal(few.length, 5);
  // 分数远低于榜首的弱证据卡被置信度门槛挡下
  const mixed = queueFoundationCandidates([['top', 100], ['low', 2], ['mid', 40]]);
  assert.ok(mixed.some((x) => x[0] === 'top') && mixed.some((x) => x[0] === 'mid'));
  assert.ok(!mixed.some((x) => x[0] === 'low'), '低于榜首 1/8 的弱证据卡不硬排');
  // 大池按规模收敛，绝不补齐到 FOUNDATION_SEED_LIMIT
  const many = queueFoundationCandidates(Array.from({ length: 80 }, (_, i) => ['id' + i, 10]));
  assert.ok(many.length > 0 && many.length <= FOUNDATION_SEED_LIMIT, '数量受天花板约束');
  assert.ok(many.length < 80, '大池按可信度/规模截断，不整池灌入');
});

test('FOUNDATION_SEED_LIMIT 不再是固定截断：24 条满分候选也不会被补齐', () => {
  // 分数 0 的候选即便给到 24 条也不得凑数
  const zeros = queueFoundationCandidates(Array.from({ length: 24 }, (_, i) => ['z' + i, 0]));
  assert.deepEqual(zeros, []);
  assert.equal(FOUNDATION_SEED_LIMIT, 24, '常量值保留为绝对天花板，但不再是固定截断');
});

// ---------------- ④ queueReseedFoundation ----------------

const MANUAL = [
  { id: 'u1', source: 'user', weight: 1, addedAt: 5, from: '' },
  { id: 'w1', source: 'wrong', weight: 4, addedAt: 1, from: '' },
  { id: 'e1', source: 'exam', weight: 2, addedAt: 2, from: '' },
  { id: 'f_old', source: 'foundation', weight: 3, addedAt: 3, from: '' }
];
function seededState() { return { v: 1, bySubject: { econ: { seeded: false, items: MANUAL.map((x) => Object.assign({}, x)) } } }; }

test('queueReseedFoundation：按候选重算、只换 foundation、记录 seededSig、不改入参', () => {
  const st = seededState();
  const next = queueReseedFoundation(st, 'econ', [['c1', 100], ['c2', 50], ['c3', 25], ['u1', 20]], 'sigA', 1000);
  assert.equal(st.bySubject.econ.items.length, 4, '不得改入参');
  assert.equal(next.bySubject.econ.seeded, true);
  assert.equal(next.bySubject.econ.seededSig, 'sigA');
  const find = (id) => next.bySubject.econ.items.find((x) => x.id === id);
  ['u1', 'w1', 'e1'].forEach((id) => assert.equal(find(id).source, MANUAL.find((x) => x.id === id).source, id + ' 手动来源必须原样保留'));
  assert.ok(!find('f_old'), '旧 foundation 条目被替换');
  assert.equal(find('u1').source, 'user', '已手动加入的 id 不被 foundation 覆盖');
  assert.equal(next.bySubject.econ.items.filter((x) => x.id === 'u1').length, 1, '同 id 不重复');
  assert.ok(find('c1') && find('c2') && find('c3'), '新候选按可信度入列');
  next.bySubject.econ.items.filter((x) => x.source === 'foundation').forEach((x) => {
    assert.equal(x.weight, SOURCE_WEIGHT.foundation, 'foundation 权重沿用 SOURCE_WEIGHT');
  });
});

test('queueReseedFoundation：无候选时不预置任何 foundation，手动条目仍在', () => {
  const st = seededState();
  const next = queueReseedFoundation(st, 'econ', [], 'sigB', 2000);
  assert.equal(next.bySubject.econ.items.filter((x) => x.source === 'foundation').length, 0, '无候选不预置');
  assert.deepEqual(queueIds(next, 'econ').slice().sort(), ['e1', 'u1', 'w1'], '只保留手动条目');
  assert.equal(next.bySubject.econ.seededSig, 'sigB');
});

test('queueReseedFoundation：relSig 变化前后 foundation 集合随之重算，手动条目不变', () => {
  let st = seededState();
  st = queueReseedFoundation(st, 'econ', [['a1', 100], ['a2', 80]], 'sig-1', 1000);
  const before = queueIds(st, 'econ').slice();
  st = queueReseedFoundation(st, 'econ', [['b1', 90], ['b2', 60]], 'sig-2', 2000);
  const after = queueIds(st, 'econ').slice();
  assert.ok(!after.includes('a1') && !after.includes('a2'), '旧签名下的 foundation 已换掉');
  assert.ok(after.includes('b1') && after.includes('b2'), '新签名下的 foundation 已入列');
  ['u1', 'w1', 'e1'].forEach((id) => {
    assert.ok(before.includes(id) && after.includes(id), id + ' 手动条目跨重算保留');
  });
  assert.equal(st.bySubject.econ.seededSig, 'sig-2');
});

test('normSig：undefined/null 归一为空串', () => {
  assert.equal(normSig(undefined), '');
  assert.equal(normSig(null), '');
  assert.equal(normSig('r1:e1'), 'r1:e1');
});

// ---------------- ⑤ 运行时入口 ----------------

test('queueReseedImportance：只替换 importance、记录 seededSig、保留手动条目', () => {
  const st = {
    v: 1,
    bySubject: {
      econ: {
        items: [
          { id: 'w1', source: 'wrong', weight: 4, addedAt: 1, from: '' },
          { id: 'i1', source: 'importance', weight: 3, addedAt: 0, from: '' }
        ]
      }
    }
  };
  const next = queueReseedImportance(st, 'econ', ['i2', 'i3'], 1000, 'sigX');
  assert.deepEqual(queueIds(next, 'econ'), ['w1', 'i2', 'i3'], '错题在前，重要度按分数顺序接续');
  assert.equal(next.bySubject.econ.items.some((x) => x.id === 'i1'), false, '旧 importance 条目被替换');
  assert.equal(next.bySubject.econ.seeded, true);
  assert.equal(next.bySubject.econ.seededSig, 'sigX');
  assert.equal(st.bySubject.econ.items.length, 2, '不改入参');
});

test('queueImportanceIds：阈值内的卡全部入队，不再截断到 24 张', () => {
  const cards = {};
  for (let i = 0; i < 40; i++) cards['c' + i] = { k: i < 20 ? 5 : 4, s: 100 - i };
  globalThis.window = { IMPORTANCE: { subjects: { demo: { cards } } } };
  try {
    assert.equal(queueImportanceIds('demo', 4).length, 40, '40 张 ≥4★ 全部入队（旧实现只留 24 张）');
    assert.equal(queueImportanceIds('demo', 5).length, 20, '阈值 5 只取 5★');
    assert.deepEqual(queueImportanceIds('demo', 0), [], '阈值 0 = 关闭该路径');
    assert.deepEqual(queueImportanceIds('nope', 4), [], '无重要度表不预置');
  } finally {
    delete globalThis.window;
  }
});

test('queueDropSources：只清指定来源，没有可清条目时返回原对象', () => {
  const st = { v: 1, bySubject: { econ: { items: [
    { id: 'u1', source: 'user', weight: 1, addedAt: 1, from: '' },
    { id: 'f1', source: 'foundation', weight: 3, addedAt: 2, from: '' },
    { id: 'x1', source: 'exam', weight: 2, addedAt: 3, from: '' }
  ] } } };
  const next = queueDropSources(st, 'econ', ['foundation', 'exam']);
  assert.deepEqual(next.bySubject.econ.items.map((x) => x.id), ['u1']);
  assert.equal(queueDropSources(next, 'econ', ['foundation', 'exam']), next, '无变化时返回原对象（避免每次落盘）');
});

test('activeQueueEnsure：清出已停用的 foundation / exam；签名一致不重写', () => {
  const lite = { v: 1, scope: 'lite', subjects: { econ: { aQueue: [['c1', 100]], relSig: 'sigA' } } };
  withGlobals(lite, (mem) => {
    let st = activeQueueRead();
    st = queueAdd(st, 'econ', { id: 'manual1', source: 'user', addedAt: 5 });
    st = queueAdd(st, 'econ', { id: 'f1', source: 'foundation', addedAt: 3 });
    st = queueAdd(st, 'econ', { id: 'x1', source: 'exam', addedAt: 4 });
    activeQueueSave(st);

    const first = activeQueueEnsure('econ', 1000);
    assert.equal(first.bySubject.econ.seededSig, 'sigA');
    assert.deepEqual(queueIds(first, 'econ'), ['manual1'], 'foundation / exam 被清出，重要度表不可用时不预置');
    assert.equal(JSON.parse(mem[ACTIVE_KEY]).bySubject.econ.seededSig, 'sigA', '状态落本地键');

    const snapshot = mem[ACTIVE_KEY];
    const same = activeQueueEnsure('econ', 9999);
    assert.equal(mem[ACTIVE_KEY], snapshot, '签名一致不重写');
    assert.deepEqual(queueIds(same, 'econ'), ['manual1']);

    lite.subjects.econ = { aQueue: [['n1', 90]], relSig: 'sigB' };
    const refreshed = activeQueueEnsure('econ', 2000);
    assert.equal(refreshed.bySubject.econ.seededSig, 'sigB');
    assert.deepEqual(queueIds(refreshed, 'econ'), ['manual1'], '重算后仍只有手动条目');
  });
});

test('activeQueueReseed：随时显式触发重算，手动条目保留', () => {
  const lite = { v: 1, scope: 'lite', subjects: { econ: { aQueue: [['c1', 100]], relSig: 'sigA' } } };
  withGlobals(lite, (mem) => {
    let st = activeQueueRead();
    st = queueAdd(st, 'econ', { id: 'w9', source: 'wrong', addedAt: 1 });
    st = queueAdd(st, 'econ', { id: 'f9', source: 'foundation', addedAt: 2 });
    activeQueueSave(st);
    const out = activeQueueReseed('econ', 3000);
    assert.deepEqual(queueIds(out, 'econ'), ['w9'], '停用来源清出，手动错题保留');
    assert.equal(out.bySubject.econ.items.find((x) => x.id === 'w9').source, 'wrong');
    assert.equal(JSON.parse(mem[ACTIVE_KEY]).bySubject.econ.seededSig, 'sigA');
  });
});

test('activeCandidateTable / activeQueueEnsure：无候选不预置；读不到表降级', () => {
  const lite = { v: 1, scope: 'lite', subjects: { acct: { aQueue: [], relSig: 'sigC' } } };
  withGlobals(lite, () => {
    assert.deepEqual(activeCandidateTable('acct'), { aQueue: [], relSig: 'sigC' });
    assert.equal(activeCandidateTable('missing'), null);
    const st = activeQueueEnsure('acct', 4000);
    assert.equal(queueIds(st, 'acct').length, 0, '无候选不预置');
    assert.equal(st.bySubject.acct.seeded, true);
    assert.equal(st.bySubject.acct.seededSig, 'sigC');
    const unknown = activeQueueEnsure('no-such-subject', 5000);
    assert.equal(queueIds(unknown, 'no-such-subject').length, 0, '读不到精简表则跳过');
  });
});

test('T243：队列增量补齐只补缺席的，并跳过用户手动移出的', () => {
  let st = { v: 1, bySubject: {} };
  st = queueAdd(st, 'econ', { id: 'a', source: 'importance', weight: 3, addedAt: 1 });
  st = queueAdd(st, 'econ', { id: 'u', source: 'user', weight: 1, addedAt: 2 });
  const topped = queueTopUpImportance(st, 'econ', ['a', 'b', 'c'], 100, { c: 1 });
  assert.deepEqual(queueIds(topped, 'econ').sort(), ['a', 'b', 'u'], '补进 b，跳过手动移出的 c，已有的 a 不重复');
  assert.equal(queueTopUpImportance(st, 'econ', ['a', 'u'], 100, {}), st, '无需补齐时返回原对象');
});

test('T242：同一来源权重内按重要度降序；不传 starOf 时行为与旧版一致', () => {
  const items = [
    { id: 'low', weight: 3, addedAt: 1 },
    { id: 'high', weight: 3, addedAt: 2 },
    { id: 'wrong', weight: 4, addedAt: 3 }
  ];
  const starOf = (id) => ({ low: 1, high: 5, wrong: 3 })[id];
  assert.deepEqual(activeQueueSort(items, starOf).map((x) => x.id), ['wrong', 'high', 'low'],
    '错题权重仍最高；同为重要度来源时 5★ 先于 1★');
  assert.deepEqual(activeQueueSort(items).map((x) => x.id), ['wrong', 'low', 'high'],
    '不传 starOf 时退回 addedAt 升序（旧行为不变）');
});

test('T242：重点队列的卡学完不自动出队，只能手动移出', () => {
  const browse = read('src/browse.mjs');
  assert.ok(!browse.includes('学完即出激活队列'), 'R4 的「学完即出队」已撤掉');
  assert.ok(!/isActiveCard\(id\)\)\s*\{\s*activeQueueSave\(queueRemove/.test(browse),
    '评分路径不得再调 queueRemove');
  assert.ok(browse.includes('deactivateCard'), '手动移出通道保留');
});

test('T237：没有关系精简表的科目也能按重要度表预置队列（签名只含 imp）', () => {
  const savedWindow = globalThis.window;
  const savedLS = globalThis.localStorage;
  const mem = {};
  globalThis.window = {
    LINK_CANDIDATES: { v: 1, scope: 'lite', subjects: {} },   // 政治没有关系精简表
    IMPORTANCE: {
      v: 2,
      subjects: {
        politics: {
          n: 3, m: 1, g: 'acad', w: { exam: 0, net: 0.38, degree: 0.15, type: 0.15, chap: 0.32 },
          cards: { p1: { k: 5, s: 100 }, p2: { k: 4, s: 80 }, p3: { k: 3, s: 60 } }
        }
      }
    }
  };
  globalThis.localStorage = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; }
  };
  try {
    const st = activeQueueEnsure('politics', 1000);
    assert.deepEqual(queueIds(st, 'politics'), ['p1', 'p2'], '阈值 4 取 5★+4★ 两张');
    assert.equal(st.bySubject.politics.seeded, true);
    assert.match(st.bySubject.politics.seededSig, /^imp:3:/, '没有关系表时签名用重要度表自身');

    const snapshot = mem[ACTIVE_KEY];
    activeQueueEnsure('politics', 2000);
    assert.equal(mem[ACTIVE_KEY], snapshot, '签名一致不重写，不会每次进入都重排');
    activeOptoutSet('politics','p2',true);
    const subject = window.IMPORTANCE.subjects.politics;
    subject.inputHash = 'changed';
    subject.cards.p1.k = 2;
    subject.cards.p3.k = 5;
    assert.deepEqual(queueIds(activeQueueEnsure('politics',3000),'politics'), ['p3']);
    assert.deepEqual(queueIds(activeQueueReseed('politics',4000),'politics'), ['p3']);
    activeOptoutSet('politics','p2',false);
    assert.deepEqual(queueIds(activeQueueReseed('politics',5000),'politics').sort(), ['p2','p3']);
  } finally {
    if (savedWindow === undefined) delete globalThis.window; else globalThis.window = savedWindow;
    if (savedLS === undefined) delete globalThis.localStorage; else globalThis.localStorage = savedLS;
  }
});

// ---------------- ⑥ 既有队列行为一字不改 ----------------

test('SOURCE_WEIGHT 顺序与数值：错题 > 重要度/基础 > 真题 > 自选；prioritizeActive / mergeQueues 行为不变', () => {
  assert.deepEqual(SOURCE_WEIGHT, { wrong: 4, importance: 3, foundation: 3, exam: 2, user: 1 });
  assert.deepEqual(Object.keys(SOURCE_WEIGHT), ['wrong', 'importance', 'foundation', 'exam', 'user']);
  assert.ok(ACTIVE_KEY.indexOf('athena_') === 0, '状态仍只落独立本地键');
  // 已有的队列内排序：错题 > 基础 > 真题 > 自选，同级 addedAt 升序
  let st = { v: 1, bySubject: {} };
  st = queueAdd(st, 'econ', { id: 'u', source: 'user', addedAt: 1 });
  st = queueAdd(st, 'econ', { id: 'e', source: 'exam', addedAt: 2 });
  st = queueAdd(st, 'econ', { id: 'f', source: 'foundation', addedAt: 3 });
  st = queueAdd(st, 'econ', { id: 'w', source: 'wrong', addedAt: 4 });
  assert.deepEqual(queueIds(st, 'econ'), ['w', 'f', 'e', 'u']);
  assert.deepEqual(prioritizeActive(['done', 'x', 'y', 'z'], ['z', 'x'], 1), ['done', 'z', 'x', 'y']);
  assert.deepEqual(mergeQueues(['a', 'b'], ['b', 'c', 'a', 'd']), ['a', 'b', 'c', 'd']);
  // queueRelInDegree（审计用）在 node 独立 import 下自足
  assert.deepEqual(queueRelInDegree({}, ['a', 'b']), { a: 0, b: 0 });
  assert.deepEqual(activeQueueSort([]), []);
});
