// tests/relations.test.mjs —— 知识关联标签中央表与学业类 REL 补全的回归守卫
//
// 覆盖：
//   ① src/relations.mjs 中央表的纯函数（白名单 / 对称 / 方向 / 别名归一 / 入度）
//   ② mirrorEdges / validateRel / relStats 的对称、自引用、悬空、白名单、前置成环判红
//   ③ 12 科学业类 REL 以 DATA 为唯一真源：白名单、覆盖率、无自引用/悬空、未产出新弱边
//   ④ 消费端源码反证：不再各自硬编码 tag 名单，统一接线到 src/relations.mjs
//   ⑤ tools/build.mjs 的 ORDER/STRIP 登记与拼接产物可解析
//
// 说明：存量「前置」互指环由 src/browse.mjs 的 Tarjan「收成同层」兼容，属既有语义，
// 因此全库校验用 { checkPrereqCycle:false }；环检测能力本身用构造数据单独判红。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  REL_TAG_META, REL_TAG_ALIAS, CARD_TYPES, cardTypeOf,
  isKnownTag, tagMeta, isSymmetricTag, isDiscrimTag, discrimTagMap, isPrereqTag,
  relSuggestTags, relSuggestRegex, relTagOptions, normalizeTag,
  mirrorEdges, validateRel, relStats, relInDegree,
  relSignature, relInDegreeEvidence, foundationTypeWeight, queueCandidateScores
} from '../src/relations.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ACAD = ['math3', 'econ', 'stats', 'politics', 'en', 'xingce', 'shenlun', 'corp', 'inv', 'mon', 'fsa', 'acct'];
const EMPTY_REL = ['fsa', 'acct'];
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// 以 window.SUBJECTS 加载学科模块；DATA 是 id 的唯一真源
function loadSubject(sid) {
  const sb = { window: { SUBJECTS: {} } };
  vm.runInNewContext(read('data/' + sid + '.js'), sb, { filename: sid + '.js' });
  const sub = sb.window.SUBJECTS[sid];
  assert.ok(sub && Array.isArray(sub.DATA), sid + ' 未加载出 DATA');
  return { sub: sub, ids: sub.DATA.map((c) => c.id) };
}

// ---------------- ① 中央表元数据 ----------------

test('REL_TAG_META：每个 tag 都声明 symmetric/directed/discrim/prereq/vizColor/label', () => {
  const keys = Object.keys(REL_TAG_META);
  assert.ok(keys.length >= 12, '关系种类过少');
  keys.forEach((t) => {
    const m = REL_TAG_META[t];
    ['symmetric', 'directed', 'discrim', 'prereq', 'vizColor', 'label'].forEach((f) => {
      assert.ok(f in m, t + ' 缺字段 ' + f);
    });
    ['symmetric', 'directed', 'discrim', 'prereq'].forEach((f) => {
      assert.equal(typeof m[f], 'boolean', t + '.' + f + ' 应为 boolean');
    });
    assert.match(m.vizColor, /^#[0-9a-f]{6}$/i, t + ' 的 vizColor 应为 6 位十六进制色');
    assert.ok(m.label.length > 0);
  });
});

test('新增关系种类齐备：理论 / 等价变换 / 上位 / 下位 都在白名单', () => {
  ['理论', '等价变换', '上位', '下位', '前置', '同类', '方法', '应用'].forEach((t) => {
    assert.ok(isKnownTag(t), t + ' 应在白名单');
  });
  assert.ok(REL_TAG_META['理论'].directed && !REL_TAG_META['理论'].symmetric);
  assert.ok(REL_TAG_META['前置'].prereq && REL_TAG_META['前置'].directed);
});

test('discrimTagMap 恰好 {同类:1,对比:1}（类比已并入同类）', () => {
  assert.deepEqual(discrimTagMap(), { '同类': 1, '对比': 1 });
  assert.ok(isDiscrimTag('同类') && isDiscrimTag('对比'));
  assert.ok(!isDiscrimTag('类比'), '类比已废弃，不再参与辨析聚类');
  assert.ok(!isDiscrimTag('等价变换'), '等价变换是对称但非辨析');
  assert.ok(!isDiscrimTag('逆运算'), '逆运算是对称但非辨析');
  assert.ok(!isDiscrimTag('相关'), 'deprecated 弱边不进聚类');
  assert.ok(!isDiscrimTag('方法'), 'directed tag 不进聚类');
});

test('isKnownTag / tagMeta / isSymmetricTag / isPrereqTag', () => {
  assert.ok(isKnownTag('前置') && isKnownTag('相关'));
  assert.ok(!isKnownTag('洛必达') && !isKnownTag('不存在的tag'));
  assert.equal(tagMeta('前置').prereq, true);
  assert.equal(tagMeta('不存在'), null);
  assert.ok(isSymmetricTag('同类') && isSymmetricTag('等价变换') && isSymmetricTag('逆运算'));
  assert.ok(!isSymmetricTag('前置') && !isSymmetricTag('相关'));
  assert.ok(isPrereqTag('前置') && !isPrereqTag('同类'));
});

test('relSuggestTags / relSuggestRegex 与错题建议清单原口径一致（子串匹配）', () => {
  assert.deepEqual(new Set(relSuggestTags()), new Set(['同类', '对比', '前置', '应用']));
  const re = relSuggestRegex();
  assert.ok(re instanceof RegExp);
  ['同类', '对比', '前置', '应用'].forEach((t) => assert.ok(re.test(t), t + ' 应命中'));
  ['相关', '方法', '理论', '延伸', '逆运算', '等价变换'].forEach((t) => assert.ok(!re.test(t), t + ' 不应命中'));
});

test('relTagOptions 排除 deprecated 弱边（不再产出新的「相关」）', () => {
  const opts = relTagOptions();
  assert.ok(opts.includes('同类') && opts.includes('前置') && opts.includes('理论'));
  assert.ok(!opts.includes('相关'), 'deprecated 的「相关」不应出现在可选 tag 里');
  assert.ok(REL_TAG_META['相关'].deprecated);
});

test('normalizeTag：白名单原样、别名归并带 note、一次性专名兜底到同类且存 note', () => {
  assert.deepEqual(normalizeTag('前置'), { tag: '前置', note: null });
  assert.deepEqual(normalizeTag('工具'), { tag: '方法', note: '工具' });
  assert.deepEqual(normalizeTag('等价'), { tag: '等价变换', note: '等价' });
  assert.deepEqual(normalizeTag('来源'), { tag: '理论', note: '来源' });
  const one = normalizeTag('需求分布'); // 未列入别名表的一次性专名 → 走中性兜底
  assert.equal(one.tag, '同类');
  assert.equal(one.note, '需求分布', '一次性专名必须逐字存进 note，不丢信息');
  assert.equal(normalizeTag('施密特').tag, '方法', '能判定为方法名的专名应归到方法');
  // 别名表的目标必须都在白名单内
  Object.values(REL_TAG_ALIAS).forEach((t) => assert.ok(isKnownTag(t), '别名目标 ' + t + ' 不在白名单'));
});

test('relInDegree 以中央表为准，deprecated 弱边不计入', () => {
  const rel = { a: [{ to: 'b', tag: '同类' }, { to: 'b', tag: '相关' }, { to: 'b', tag: '方法' }, { to: 'b', tag: '未知tag' }] };
  assert.deepEqual(relInDegree(rel, ['a', 'b']), { a: 0, b: 2 });
});

test('T195 CARD_TYPES 六类齐备，cardTypeOf 按标题分类且显式 ctype 优先', () => {
  assert.deepEqual(Object.keys(CARD_TYPES),
    ['concept', 'formula', 'theorem', 'distinction', 'procedure', 'application'],
    '六个键：概念 / 公式 / 定理 / 辨析 / 流程 / 应用');
  Object.values(CARD_TYPES).forEach((m) => {
    assert.ok(m.label && /^#[0-9a-f]{6}$/i.test(m.vizColor), '每类都有中文标签与 vizColor');
  });
  assert.equal(cardTypeOf({ title: '函数极限的定义' }), 'concept', '普通定义归概念');
  assert.equal(cardTypeOf({ title: '方差的计算公式' }), 'formula', '公式归公式');
  assert.equal(cardTypeOf({ title: '中心极限定理' }), 'theorem', '定理归定理');
  assert.equal(cardTypeOf({ title: '两类错误的辨析' }), 'distinction', '辨析归辨析');
  assert.equal(cardTypeOf({ title: '假设检验的解题步骤' }), 'procedure', '流程归流程');
  assert.equal(cardTypeOf({ title: '回归模型的实务场景' }), 'application', '应用归应用');
  assert.equal(cardTypeOf({ title: '完全中性的标题' }, '求极限：解题方法'), 'procedure', '检索短语也参与判定');
  assert.equal(cardTypeOf({ title: '本该是公式', ctype: 'procedure' }), 'procedure', '显式 ctype 优先');
  assert.equal(cardTypeOf({ title: '流程标题', ctype: 'bogus' }), 'procedure', '非法 ctype 回退到标题判定');
  assert.equal(cardTypeOf({ title: '', ctype: 'formula' }), 'formula', '空标题也可用显式 ctype');
});

// ---------------- ①b 重点队列候选：REL 签名 / 入度证据 / 类型门控 / 评分 ----------------

test('relSignature：确定性、键序与溯源字段无关、REL 一变即变、悬空引用跳过', () => {
  const ids = ['a', 'b', 'c'];
  const rel = { a: [{ to: 'b', tag: '前置' }, { to: 'c', tag: '同类' }], b: [{ to: 'a', tag: '同类' }] };
  const s1 = relSignature(rel, ids);
  assert.match(s1, /^r1:e3:n3:h[0-9a-f]{8}$/, '签名含边数 / 节点数 / 8 位哈希');
  // 键序、边内顺序不同但边集合一致 → 签名一致
  const reordered = { b: [{ to: 'a', tag: '同类' }], a: [{ to: 'c', tag: '同类' }, { to: 'b', tag: '前置' }] };
  assert.equal(relSignature(reordered, ids), s1);
  // src / note 溯源字段不参与签名
  const provenance = { a: [{ to: 'b', tag: '前置', src: 'x', note: 'y' }, { to: 'c', tag: '同类' }], b: [{ to: 'a', tag: '同类' }] };
  assert.equal(relSignature(provenance, ids), s1);
  // 边数 / tag 分布 / 节点数任一变化 → 签名变化
  assert.notEqual(relSignature({ a: [{ to: 'b', tag: '前置' }] }, ids), s1);
  assert.notEqual(relSignature({ a: [{ to: 'b', tag: '同类' }, { to: 'c', tag: '同类' }], b: [{ to: 'a', tag: '同类' }] }, ids), s1);
  assert.notEqual(relSignature(rel, ['a', 'b', 'c', 'd']), s1);
  // 悬空 from / to 一律跳过
  assert.equal(relSignature({ ghost: [{ to: 'a', tag: '同类' }], a: [{ to: 'nope', tag: '同类' }] }, ids),
    relSignature({}, ids));
});

test('relInDegreeEvidence：关联/前置入度、弃用「相关」、白名单外、悬空与自引用跳过', () => {
  const ids = ['a', 'b', 'c'];
  const rel = {
    a: [{ to: 'b', tag: '前置' }, { to: 'b', tag: '同类' }, { to: 'b', tag: '相关' }, { to: 'b', tag: '未知tag' }],
    b: [{ to: 'c', tag: '前置' }, { to: 'c', tag: '方法' }],
    c: [{ to: 'c', tag: '同类' }],
    ghost: [{ to: 'a', tag: '同类' }]
  };
  assert.deepEqual(relInDegreeEvidence(rel, ids), {
    a: { rin: 0, pin: 0 },
    b: { rin: 2, pin: 1 },   // 前置 + 同类；相关 / 白名单外不计
    c: { rin: 2, pin: 1 }    // 前置 + 方法；自引用不计
  });
});

test('foundationTypeWeight：概念/公式/定理可作基础，辨析次之，做题程序/应用类为 0', () => {
  assert.equal(foundationTypeWeight({ title: '函数极限的定义' }), 3);
  assert.equal(foundationTypeWeight({ title: '方差公式' }), 3);
  assert.equal(foundationTypeWeight({ title: '中心极限定理' }), 3);
  assert.equal(foundationTypeWeight({ title: '两类错误的辨析' }), 2);
  assert.equal(foundationTypeWeight({ title: '假设检验解题步骤' }), 0, '做题程序不靠入度当基础');
  assert.equal(foundationTypeWeight({ title: '回归模型实务场景' }), 0, '应用题型不靠入度当基础');
  assert.equal(foundationTypeWeight({ title: '完全中性', ctype: 'procedure' }), 0, '显式 ctype 优先');
});

test('queueCandidateScores：REL 入度为主、前置权重更高、类型门控、无证据不入候选', () => {
  const cards = [
    { id: 'a', title: '基础定义' },   // concept
    { id: 'b', title: '某定理' },     // theorem
    { id: 'p', title: '解题步骤' },   // procedure
    { id: 'z', title: '孤立定义' },   // concept，无入边
    { id: 's1', title: '源卡一' },
    { id: 's2', title: '源卡二' },
    { id: 's3', title: '源卡三' }
  ];
  const rel = {
    s1: [{ to: 'a', tag: '同类' }, { to: 'a', tag: '同类' }],                     // a: rin=2 pin=0
    s2: [{ to: 'b', tag: '前置' }, { to: 'b', tag: '前置' }],                     // b: rin=2 pin=2
    s3: [{ to: 'p', tag: '前置' }, { to: 'p', tag: '同类' }, { to: 'p', tag: '同类' }, { to: 'a', tag: '相关' }]
  };
  const scores = queueCandidateScores(rel, cards, {}, {});
  const map = Object.fromEntries(scores);
  assert.equal(map['a'], 7, '概念卡：入度×2 + 类型加成；弃用「相关」不计（否则会是 9）');
  assert.equal(map['b'], 15, '定理卡：前置入度权重更高（2×4）+ 关联入度 + 类型加成');
  assert.ok(map['b'] > map['a'], '前置入度权重更高');
  assert.ok(!('p' in map), '做题程序类不靠入度当基础，不入候选');
  assert.ok(!('z' in map), '无证据卡不硬排、不凑数');
  assert.ok(!('s1' in map) && !('s2' in map) && !('s3' in map), '仅作源、无入度的卡不入候选');
  assert.deepEqual(scores.map((x) => x[0]), ['b', 'a'], '按分数降序');
  // 真题频次仅作弱信号（封顶），不得盖过 REL 主信号
  const withExam = Object.fromEntries(queueCandidateScores(rel, cards, {}, { z: 1000, a: 1000 }));
  assert.equal(withExam['z'], 6, '真题弱信号封顶 6');
  assert.ok(withExam['b'] > withExam['z'], 'REL 主信号仍高于真题弱信号');
  assert.ok(withExam['a'] - map['a'] <= 6, '弱信号只是小额叠加');
});

test('T195 buildClusters 可选 typeOf：同类型才聚簇，缺省与两参版一致', async () => {
  const { buildClusters, MAX_CLUSTER } = await import('../src/interleave.mjs');
  const ids = ['a', 'b', 'c', 'd'];
  const rel = { a: [{ to: 'b', tag: '同类' }], c: [{ to: 'd', tag: '对比' }] };
  const plain = buildClusters(ids, rel);
  assert.deepEqual(buildClusters(ids, rel, undefined), plain, '缺省 typeOf 与两参版逐字一致');
  assert.deepEqual(plain.find((cl) => cl.includes('a')).slice().sort(), ['a', 'b'], '两参版 a/b 同簇');
  assert.deepEqual(buildClusters(ids, rel, () => 'concept'), plain, '两端类型相同时结果与两参版一致');
  const typeOf = (id) => (id === 'b' || id === 'd') ? 'procedure' : 'concept';
  const typed = buildClusters(ids, rel, typeOf);
  assert.ok(typed.every((cl) => cl.length === 1), '两端类型不同时不聚簇（只删边不加边）');
  assert.deepEqual(typed.map((cl) => cl[0]), ids, '簇退化为各自成簇，卡片不丢、顺序不变');
  assert.equal(MAX_CLUSTER, 6, 'MAX_CLUSTER 仍为 6');
  assert.deepEqual(discrimTagMap(), { '同类': 1, '对比': 1 }, '辨析 tag 两项（类比已并入同类）');
});

// ---------------- ② mirrorEdges / validateRel / relStats ----------------

test('mirrorEdges：给对称 tag 补镜像、带 src、幂等、不改入参', () => {
  const rel = {
    a: [{ to: 'b', tag: '同类' }, { to: 'c', tag: '前置' }, { to: 'd', tag: '相关' }],
    b: []
  };
  const m = mirrorEdges(rel);
  assert.ok(m.b.some((e) => e.to === 'a' && e.tag === '同类' && e.src === 'mirror'));
  assert.ok(!m.c, '前置是 directed，不应补镜像');
  assert.ok(!m.d, '相关是 deprecated，不应补镜像（不产出新弱边）');
  assert.equal(rel.b.length, 0, 'mirrorEdges 不得改入参');
  assert.deepEqual(mirrorEdges(m), m, 'mirrorEdges 必须幂等');
});

test('mirrorEdges(rel, ids)：跳过自引用/悬空，且目标无 REL key 时也补出边', () => {
  const rel = { a: [{ to: 'a', tag: '同类' }, { to: 'b', tag: '同类' }, { to: 'ghost', tag: '同类' }] };
  const m = mirrorEdges(rel, ['a', 'b']);
  // mirrorEdges 只做对称化、不删原边（清自引用是 cleanRel / validateRel 的职责）；
  // 这里断言「没有为自引用新补出镜像边」。
  assert.ok(!m.a.some((e) => e.to === 'a' && e.src === 'mirror'), '自引用不补镜像');
  assert.ok(m.b && m.b.some((e) => e.to === 'a' && e.src === 'mirror'), '目标原本无 key 也应拿到出边');
  assert.ok(!m.ghost, '传入 ids 后悬空目标不得凭空造卡');
});

test('validateRel 判红：自引用', () => {
  const v = validateRel({ a: [{ to: 'a', tag: '同类' }] }, ['a']);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => e.type === 'self-ref'));
});

test('validateRel 判红：悬空 to 与不在 DATA 的 key', () => {
  const v = validateRel({ a: [{ to: 'ghost', tag: '同类' }], ghost: [{ to: 'a', tag: '同类' }] }, ['a']);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => e.type === 'dangling-to'));
  assert.ok(v.errors.some((e) => e.type === 'dangling-from'));
});

test('validateRel 判红：白名单外 tag', () => {
  const v = validateRel({ a: [{ to: 'b', tag: '洛必达' }] }, ['a', 'b']);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => e.type === 'unknown-tag'));
});

test('validateRel 判红：前置成环；checkPrereqCycle:false 可容忍存量环', () => {
  const cyc = {
    a: [{ to: 'b', tag: '前置' }],
    b: [{ to: 'a', tag: '前置' }],
    c: [{ to: 'd', tag: '前置' }]
  };
  const ids = ['a', 'b', 'c', 'd'];
  const strict = validateRel(cyc, ids);
  assert.equal(strict.ok, false);
  assert.ok(strict.errors.filter((e) => e.type === 'prereq-cycle').length >= 2);
  const tolerant = validateRel(cyc, ids, { checkPrereqCycle: false });
  assert.equal(tolerant.ok, true, '关掉环检测后仅剩自引用/悬空/白名单校验，应通过');
});

test('validateRel：干净数据 ok:true', () => {
  const rel = { a: [{ to: 'b', tag: '同类', note: '原tag' }], b: [{ to: 'c', tag: '前置', src: 'meta-in-title:X' }] };
  assert.equal(validateRel(rel, ['a', 'b', 'c']).ok, true);
});

test('relStats：无出边 / 完全孤立 / 单向率', () => {
  const rel = {
    a: [{ to: 'b', tag: '同类' }],
    b: [{ to: 'a', tag: '同类' }, { to: 'c', tag: '前置' }]
  };
  const s = relStats(rel, ['a', 'b', 'c', 'd']);
  assert.equal(s.cards, 4);
  assert.equal(s.edges, 3);
  assert.equal(s.noOut, 2);              // c、d 无出边
  assert.equal(s.isolated, 1);            // d 完全孤立
  assert.equal(s.directedPairs, 3);       // a→b, b→a, b→c
  assert.equal(s.oneWay, 1);             // 只有 b→c 缺反向
  assert.equal(s.selfRef, 0);
  assert.equal(s.dangling, 0);
  assert.equal(s.unknownTags, 0);
});

// ---------------- ③ 11 科 REL 数据（以 DATA 为唯一真源） ----------------

test('12 科 REL：白名单 / 自引用 / 悬空 基础校验全绿', () => {
  ACAD.forEach((sid) => {
    const { sub, ids } = loadSubject(sid);
    assert.equal(new Set(ids).size, ids.length, sid + ' DATA 存在重复 id');
    const v = validateRel(sub.REL, ids, { checkPrereqCycle: false });
    assert.equal(v.ok, true, sid + ': ' + JSON.stringify(v.errors.slice(0, 3)));
  });
});

test('12 科每科都有出边覆盖；2 个原空 REL 学科完全孤立=0', () => {
  ACAD.forEach((sid) => {
    const { sub, ids } = loadSubject(sid);
    const s = relStats(sub.REL, ids);
    assert.ok(s.outKeys > 0, sid + ' 仍无 REL 出边');
    assert.ok(s.edges > 0, sid + ' 仍无边');
    assert.equal(s.selfRef, 0, sid + ' 仍有自引用');
    assert.equal(s.dangling, 0, sid + ' 仍有悬空');
    assert.equal(s.unknownTags, 0, sid + ' 仍有白名单外 tag');
    if (EMPTY_REL.includes(sid)) {
      assert.equal(s.isolated, 0, sid + ' 流程卡也应有关系');
      assert.equal(s.noOut, 0, sid + ' 应有出边');
    }
  });
});

test('全库：未产出新的「相关」弱边（T221 删卡后 1215 基线）', () => {
  let related = 0;
  ACAD.forEach((sid) => {
    const { sub } = loadSubject(sid);
    Object.values(sub.REL || {}).forEach((arr) => arr.forEach((e) => { if (e.tag === '相关') related++; }));
  });
  // T226 清掉 math3/stats/econ 的存量「相关」弱边后基线降至 353；此后只许减少，不得新增。
  assert.ok(related <= 353, '「相关」弱边只许减少（当前 ' + related + '，基线 353），不得新增');
});

test('全库：迁移边逐字存 note；2 空科新边带可溯源 src', () => {
  let withNote = 0;
  ACAD.forEach((sid) => {
    const { sub } = loadSubject(sid);
    Object.values(sub.REL || {}).forEach((arr) => arr.forEach((e) => {
      if (e.note) {
        withNote++;
        assert.ok(isKnownTag(e.tag), sid + ' 带 note 的边 tag 必须在白名单');
      }
      if (EMPTY_REL.includes(sid)) {
        assert.ok(e.src, sid + ' 的每条边都必须有 src 依据');
        assert.match(e.src, /^(same-cat|title-substr|meta-prefix|meta-in-title|manual:|mirror)/);
      }
    }));
  });
  assert.ok(withNote >= 100, '被归并的历史 tag 必须以 note 保留（不丢信息）');
});

test('全库：完全孤立卡数与单向率相对基线显著下降', () => {
  let isolated = 0, pairs = 0, oneWay = 0;
  ACAD.forEach((sid) => {
    const { sub, ids } = loadSubject(sid);
    const s = relStats(sub.REL, ids);
    isolated += s.isolated; pairs += s.directedPairs; oneWay += s.oneWay;
  });
  // 基线：完全孤立 563、单向率 65.6%（2129/3247）
  assert.ok(isolated < 300, '完全孤立卡应显著低于基线 563，实际 ' + isolated);
  assert.ok(oneWay / pairs < 0.45, '单向率应显著低于基线 65.6%，实际 ' + (100 * oneWay / pairs).toFixed(1) + '%');
});

test('2 空科前置边：方向为后继→前置、src 可溯源、零成环', () => {
  EMPTY_REL.forEach((sid) => {
    const { sub, ids } = loadSubject(sid);
    // 2 空科存量前置为 0，本次新建的前置边必须零环
    assert.equal(validateRel(sub.REL, ids).ok, true, sid + ' 新建前置边不得成环');
    Object.keys(sub.REL).forEach((from) => {
      sub.REL[from].forEach((e) => {
        if (e.tag !== '前置') return;
        assert.match(e.src, /^meta-(prefix-strict|in-title):/, sid + ' 前置边必须有 META 短语依据');
        assert.notEqual(e.to, from);
        assert.ok(ids.includes(e.to));
      });
    });
  });
});

// ---------------- ④ 消费端源码反证 ----------------

test('消费端统一接线到 relations.mjs，不再各自硬编码 tag 名单', () => {
  const inter = read('src/interleave.mjs');
  assert.match(inter, /discrimTagMap/, 'interleave 应从中央表读辨析 tag');
  assert.doesNotMatch(inter, /const DISCRIM_TAGS = \{/, 'interleave 不应再直接硬编码 DISCRIM_TAGS 赋值');
  // 注：node 单测独立 import 时中央表未拼接，interleave 保留一个同构兼容兜底；
  //     下面的 deepEqual 断言保证它与中央表 discrimTagMap() 逐字一致，不产生口径漂移。
  assert.match(inter, /const MAX_CLUSTER = 6/, 'MAX_CLUSTER=6 不得改变');

  const wrong = read('src/wrong.mjs');
  assert.match(wrong, /relSuggestRegex/, 'wrong 建议清单应由中央表生成的正则判定');
  assert.doesNotMatch(wrong, /同类\|类比\|对比\|前置\|应用/, 'wrong 不应再残留硬编码 tag 正则名单');

  const browse = read('src/browse.mjs');
  assert.match(browse, /isPrereqTag/, 'browse 前置判定应走中央表');
  assert.match(browse, /relTagOptions/, 'browse 关联下拉应走中央表');
  assert.doesNotMatch(browse, /e\.tag !== '前置'/, 'browse prereqOf 不应再硬编码前置字面量');
  assert.doesNotMatch(browse, /\['同类', '对比', '类比', '相关', '前置', '方法', '应用'\]/, 'browse UI 不应再硬编码 tag 名单');
  // 前置方向语义保持不变
  assert.match(browse, /表示 B 是 A 的前置/, '前置「后继→前置」方向注释/语义必须保留');

  const queues = read('src/queues.mjs');
  assert.match(queues, /relInDegree/, 'queues 关联入度口径应接线到中央表');
  assert.match(queues, /SOURCE_WEIGHT = \{ wrong: 4, importance: 3, foundation: 3, exam: 2, user: 1 \}/, '重点队列权重不得改变');
});

test('DISCRIM_TAGS 与中央表 discrimTagMap() 一致（node 兼容兜底不漂移）', async () => {
  const { DISCRIM_TAGS, MAX_CLUSTER } = await import('../src/interleave.mjs');
  assert.deepEqual(DISCRIM_TAGS, discrimTagMap());
  assert.equal(MAX_CLUSTER, 6);
});

test('queueRelInDegree 在 node 独立 import 下自足（不改变重点队列行为）', async () => {
  const { queueRelInDegree } = await import('../src/queues.mjs');
  assert.deepEqual(queueRelInDegree({}, ['a', 'b']), { a: 0, b: 0 });
});

test('browse prereq helpers 块在隔离 vm 中自足（不依赖 relations.mjs）', () => {
  const SRC = read('src/browse.mjs');
  const B = '// ===== BEGIN TESTABLE prereq helpers =====';
  const E = '// ===== END TESTABLE prereq helpers =====';
  const block = SRC.slice(SRC.indexOf(B), SRC.indexOf(E) + E.length);
  const sb = {};
  vm.createContext(sb);
  vm.runInContext(block + '\nthis.prereqOf = prereqOf;\nthis.prereqOrder = prereqOrder;', sb);
  const rel = { a: [{ to: 'b', tag: '前置' }, { to: 'c', tag: '同类' }, { to: 'a', tag: '前置' }] };
  assert.deepEqual(Array.from(sb.prereqOf('a', rel)), ['b']);
  assert.deepEqual(Array.from(sb.prereqOrder(['a', 'b'], rel, () => false)), ['b', 'a']);
});

// ---------------- ⑤ build 接线 ----------------

test('tools/build.mjs 登记 relations.mjs，且拼接产物零顶层 ESM / 可解析', async () => {
  const build = await import('../tools/build.mjs');
  assert.ok(build.ORDER.includes('relations.mjs'), 'ORDER 必须登记 relations.mjs');
  assert.ok(build.STRIP.has('relations.mjs'), 'STRIP 必须登记 relations.mjs（剥掉 TESTABLE export 块）');
  const product = build.buildProduct();
  const esmLines = product.split('\n').filter((l) => /^\s*(export|import)\b/.test(l));
  assert.equal(esmLines.length, 0, '拼接产物不得残留顶层 ESM 语句');
  assert.doesNotThrow(() => new vm.Script(product), '拼接产物必须能被解析');
  ['function discrimTagMap(', 'function relSuggestRegex(', 'function isPrereqTag(',
    'function relInDegree(', 'const REL_TAG_META ='].forEach((needle) => {
    assert.ok(product.includes(needle), '产物缺少 ' + needle);
  });
});

test('前置方向：依赖方 → 前置（抽样六组，防止方向再次反转）', () => {
  const samples = [
    ['econ', 'pd02', 'pd01'], ['econ', 'rv02', 'rv01'],
    ['stats', 'pb05', 'pb04'], ['stats', 'sm02', 'sm01'],
    ['math3', 'd01', 'ext01'], ['politics', 'hs02', 'hs01']
  ];
  for (const [sid, dep, pre] of samples) {
    const { sub } = loadSubject(sid);
    const f = (sub.REL[dep] || []).some((e) => e.to === pre && e.tag === '前置');
    assert.ok(f, sid + ' ' + dep + '→' + pre + ' 应为前置');
    const back = (sub.REL[pre] || []).some((e) => e.to === dep && e.tag === '前置');
    assert.ok(!back, sid + ' ' + pre + '→' + dep + ' 不应同时为前置');
  }
});

test('体系科目均有有效知识关联，新关系不得指向已归档卡', () => {
  for (const sid of JSON.parse(read('content/manifest.json')).subjects) {
    if (['sishu', 'wujing', 'poem'].includes(sid)) continue;
    const { sub } = loadSubject(sid);
    const active = sub.DATA.filter(c => !c.archived).map(c => c.id);
    const check = validateRel(sub.REL, active);
    assert.deepEqual(check.errors, [], sid);
    for (const [from, edges] of Object.entries(sub.REL)) {
      const unique = new Set(edges.map(e => JSON.stringify([e.to, e.tag])));
      assert.equal(unique.size, edges.length, sid + '/' + from + ' 重复关系');
      for (const edge of edges) {
        if (isDiscrimTag(edge.tag)) assert.ok(sub.REL[edge.to]?.some(r => r.to === from && r.tag === edge.tag), sid + '/' + from);
      }
    }
    assert.ok(relStats(sub.REL, active).edges > 0, sid);
    if (ACAD.includes(sid)) assert.equal(relStats(sub.REL, active).isolated, 0, sid);
  }
});
