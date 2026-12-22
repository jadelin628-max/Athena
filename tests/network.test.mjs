import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'src/network.mjs'), 'utf8');
const BEGIN = '// ===== BEGIN TESTABLE network =====';
const END = '// ===== END TESTABLE network =====';
const a = src.indexOf(BEGIN), b = src.indexOf(END);
if (a < 0 || b < 0) throw new Error('network.mjs 缺少 TESTABLE 标记块');
const block = src.slice(a + BEGIN.length, b);
const EXPORTS = ['studyNodeState', 'netTrace', 'netSeed', 'netBuildGraph', 'netMetrics', 'netLayout2D', 'netLayout3D', 'netProject3D', 'netRelations', 'netTexShort'];
const sandbox = {};
vm.runInNewContext(block + '\n' + EXPORTS.map((n) => `this.${n} = ${n};`).join('\n'), sandbox);
const { netBuildGraph, netMetrics, netLayout2D, netLayout3D, netProject3D, netRelations, netTexShort } = sandbox;

const TAG = {
  前置: { directed: true, symmetric: false, vizColor: '#d1495b' },
  同类: { directed: false, symmetric: true, vizColor: '#2f6fb0' },
  延伸: { directed: true, symmetric: false, vizColor: '#8a94a6' },
  相关: { directed: false, symmetric: false, vizColor: '#b9bec7' }
};
const cards = [
  { id: 'a', title: 'A', cat: 'x' },
  { id: 'b', title: 'B', cat: 'x' },
  { id: 'c', title: 'C', cat: 'y' },
  { id: 'd', title: 'D', cat: 'y' },
  { id: 'z', title: '旧卡', cat: 'x', archived: true }
];
const rel = {
  a: [{ to: 'b', tag: '同类' }, { to: 'c', tag: '前置' }, { to: 'a', tag: '延伸' }, { to: 'zz', tag: '前置' }],
  b: [{ to: 'a', tag: '同类' }, { to: 'c', tag: '前置' }],
  c: [{ to: 'd', tag: '前置' }],
  z: [{ to: 'a', tag: '前置' }],
  x: [{ to: 'a', tag: '相关' }]
};

test('建图：剔除归档/自环/缺失端点，对称关系去重，有向关系保留方向', () => {
  const g = netBuildGraph(cards, rel, TAG);
  assert.deepEqual(Array.from(g.nodes, (n) => n.id), ['a', 'b', 'c', 'd']);
  const pairs = Array.from(g.edges, (e) => e.from + '>' + e.to + ':' + e.tag).sort();
  assert.deepEqual(pairs, ['a>b:同类', 'a>c:前置', 'b>c:前置', 'c>d:前置']);
  // a→b 与 b→a 的同类只留一条；a→a 自环、zz 缺失、归档卡 z 的边都不在
  assert.equal(g.edges.filter((e) => e.tag === '同类').length, 1);
  assert.ok(!g.edges.some((e) => e.from === e.to));
  assert.ok(!g.edges.some((e) => e.from === 'z'));
});

test('指标：入度/前置深度/后代数，显著度随被引用与支撑量上升', () => {
  const g = netBuildGraph(cards, rel, TAG);
  netMetrics(g.nodes, g.edges);
  const by = Object.fromEntries(g.nodes.map((n) => [n.id, n]));
  assert.equal(by.a.indeg, 0);       // a→b 的同类去重后只留 a→b
  assert.equal(by.b.indeg, 1);
  assert.equal(by.c.indeg, 2);       // a→c、b→c 两条前置
  assert.equal(by.c.desc, 2);        // a、b 依赖 c
  assert.equal(by.d.desc, 3);        // c、a、b 都（间接）依赖 d
  assert.equal(by.a.depth, 2);       // a→c→d
  assert.equal(by.d.depth, 0);       // d 是前置根
  assert.ok(by.c.score > by.a.score, '被引用更多的 C 应比 A 显著');
  assert.ok(by.c.score > 0 && by.a.score >= 0);
});

test('2D 布局：同种子结果一致、落在画布内、无 NaN', () => {
  const mk = () => netBuildGraph(cards, rel, TAG);
  const g1 = mk(), g2 = mk();
  netLayout2D(g1.nodes, g1.edges, 800, 600, 7);
  netLayout2D(g2.nodes, g2.edges, 800, 600, 7);
  g1.nodes.forEach((n, i) => {
    assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y), n.id + ' 坐标应为有限数');
    assert.ok(n.x >= 0 && n.x <= 800, n.id + ' x 越界');
    assert.ok(n.y >= 0 && n.y <= 600, n.id + ' y 越界');
    assert.ok(Math.abs(n.x - g2.nodes[i].x) < 1e-6, n.id + ' 同种子 x 应一致');
    assert.ok(Math.abs(n.y - g2.nodes[i].y) < 1e-6, n.id + ' 同种子 y 应一致');
  });
});

test('3D 布局与投影：球面初始化有限、投影中心在视口中心、远点更小', () => {
  const g = netBuildGraph(cards, rel, TAG);
  netLayout3D(g.nodes, g.edges, 11);
  g.nodes.forEach((n) => {
    assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y) && Number.isFinite(n.z));
    const r = Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z);
    assert.ok(r > 80 && r < 420, n.id + ' 应落在球面附近，实际 ' + r.toFixed(1));
  });
  const view = { yaw: 0, pitch: 0, dist: 900, fov: 820, zoom: 1, cx: 400, cy: 300, panX: 0, panY: 0 };
  const c = netProject3D({ x: 0, y: 0, z: 0 }, view);
  assert.ok(Math.abs(c.x - 400) < 1e-6 && Math.abs(c.y - 300) < 1e-6);
  const near = netProject3D({ x: 0, y: 0, z: -300 }, view);
  const far = netProject3D({ x: 0, y: 0, z: 300 }, view);
  assert.ok(near.s > far.s, '近处节点的投影缩放应更大');
});

test('关联分组：入边 / 出边互斥，且不丢边、不漏自环', () => {
  const edges = [
    { from: 'a', to: 'b', tag: '同类' },
    { from: 'a', to: 'c', tag: '前置' },
    { from: 'b', to: 'c', tag: '前置' },
    { from: 'c', to: 'd', tag: '前置' },
    { from: 'c', to: 'c', tag: '延伸' }
  ];
  const a = netRelations(edges, 'a');
  assert.equal(a.outgoing.length, 2);
  assert.equal(a.incoming.length, 0);
  const c = netRelations(edges, 'c');
  assert.equal(c.incoming.length, 2);            // a→c、b→c
  assert.equal(c.outgoing.length, 1);            // c→d（自环不计）
  assert.deepEqual(Array.from(c.outgoing, (e) => e.to), ['d']);
  const d = netRelations(edges, 'd');
  assert.equal(d.incoming.length, 1);
  assert.equal(d.outgoing.length, 0);
});

test('画布标签：上下标/分式/函数名压成可读 Unicode，不丢信息', () => {
  assert.equal(netTexShort('$(x^{n})$ 求导'), '(xⁿ) 求导');
  assert.equal(netTexShort('$\\log_{a} x$ 求导'), 'logₐ x 求导');
  assert.equal(netTexShort('$\\frac{x^{2}}{2}$'), 'x²/2');
  assert.equal(netTexShort('$\\int \\frac{1}{x}\\,dx$'), '∫ 1/x dx');
  assert.equal(netTexShort('$\\operatorname{arccot} x$ 求导'), 'arccot x 求导');
  assert.equal(netTexShort('$(1+x)^{\\alpha}-1$'), '(1+x)ᵅ-1');
  assert.equal(netTexShort('$\\sqrt{x^{2}+1}$'), '√(x²+1)');
  assert.equal(netTexShort('Ax=0 与 A^TAx=0 同解'), 'Ax=0 与 AᵀAx=0 同解');
  assert.equal(netTexShort('Ax=0 与 A^TAx=0 同解'), 'Ax=0 与 AᵀAx=0 同解');
});

test('网络追溯区分方向、最短层级和一跳邻居，遇环终止', () => {
  const edges = [['a','b'],['a','c'],['b','c'],['c','d'],['d','a'],['d','e'],['a','f','对比']]
    .map(([from,to,tag='前置'])=>({from,to,tag}));
  const trace = kind => Array.from(sandbox.netTrace(edges,'a',kind).entries(), pair=>Array.from(pair));
  assert.deepEqual(trace('before'),[['a',0],['b',1],['c',1],['d',2],['e',3]]);
  assert.deepEqual(trace('after'),[['a',0],['d',1],['c',2],['b',3]]);
  assert.deepEqual(trace('near'),[['a',0],['b',1],['c',1],['d',1],['f',1]]);
});

test('网络区分到期、薄弱、已掌握和无历史，不用未学卡推算遗忘',()=>{
  const key = (state,due,r,mature=true)=>sandbox.studyNodeState({state,due},r,90,mature,10);
  assert.equal(key('new',0,null),'fresh');
  assert.equal(key('review',10,80),'due');
  assert.equal(key('review',11,89),'weak');
  assert.equal(key('review',11,90),'solid');
  assert.equal(key('relearning',9,null),'weak');
  assert.equal(key('learning',9,null,false),'active');
});
