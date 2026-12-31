import test from 'node:test';
import {readFileSync} from 'node:fs';
import {identifyTopics} from '../tools/stats-representation.mjs';
import assert from 'node:assert/strict';
import { assessFoundation, auditStats, examStars, orderTied, taskEvidence } from '../tools/audit-task-value.mjs';

test('任务价值按卷去重，高等级同时要求五套卷和三个年份', () => {
  const q = (school, year) => ({school, year});
  const a = q('A', 2020);
  assert.equal(taskEvidence([]).task, '未知');
  assert.deepEqual(taskEvidence([a, a, q(' A ', 2020), q('', 2022), q('A', null)]),
    {task:'低', papers:1, years:1});
  const four = [a, q('B', 2020), q('A', 2021), q('B', 2021)];
  assert.equal(taskEvidence(four.slice(0,2)).task, '中');
  assert.equal(taskEvidence([...four, q('C', 2021)]).task, '中');
  assert.equal(taskEvidence([...four.slice(0,3), q('C', 2022)]).task, '中');
  assert.equal(taskEvidence([...four, q('C', 2022)]).task, '高');
});

test('任务与内在等级均单调，考频不能制造五星', () => {
  const tasks = ['未知', '低', '中', '高'];
  const matrix = [1,2,3,4,5].map(n => tasks.map(t => examStars(n,t)));
  assert.deepEqual(matrix, [[1,1,2,3],[2,2,2,3],[3,3,3,4],[4,4,4,4],[5,5,5,5]]);
  for (const [i,row] of matrix.entries()) for (const [j,v] of row.entries()) {
    if (i) assert.ok(v >= matrix[i-1][j]);
    if (j) assert.ok(v >= row[j-1]);
  }
});

test('应试只调整明确同路径、同星、同优先级的连续可学候选', () => {
  const card = (id, task, extra) => ({id, task, path:'分布', chapter:'概率', exam:3, priority:0, ...extra});
  const rows = [card(1,'低'), card(2,'高'), card(3,'高'), card(4,'中'), card(5,'未知')];
  assert.deepEqual(orderTied(rows,true).map(x=>x.id), [2,3,4,1,5]);
  assert.deepEqual(orderTied(rows), rows);
  for (const patch of [{path:'估计'}, {chapter:'抽样'}, {priority:1}, {exam:4}, {path:null}]) {
    const sample = [rows[0], card(6,'高',patch), rows[1]];
    assert.deepEqual(orderTied(sample,true), sample);
  }
});

test('统计学首轮基线与跨科挂接，保留低星前置、同题提示及待核标记', () => {
  const {rows,summary} = auditStats();
  const byId = Object.fromEntries(rows.map(x => [x.id,x]));
  assert.equal(Object.keys(byId).length,391);
  assert.deepEqual(summary.task, {高:107, 中:79, 低:68, 未知:137});
  assert.deepEqual(summary.base, {byStarsFromOne:[105,33,134,74,45],direct:119,withPrerequisites:124});
  assert.deepEqual(summary.exam, {byStarsFromOne:[81,37,132,96,45],direct:141,withPrerequisites:147});
  assert.deepEqual(summary.foundation, {高:72, 中:120, 低:199});
  assert.equal(byId.pb05.examPath,'直接');
  assert.deepEqual(byId.pb05.support.cores, ['pb06','pb07']);
  assert.equal(byId.stbase2.support.direct,1);
  assert.equal(byId.stbase2.support.all.length,8);
  assert.equal(byId.stbase2.foundation,'高');
  assert.equal(byId.jj08.foundation,'中');
  assert.equal(byId.jj08.basePath,'未选');
  assert.equal(byId.ts03.exam,3);
  assert.equal(byId.ts03.pending,true);
  assert.deepEqual(byId.ts03.same,['ys02']);
  const math = auditStats(['math3']).rows;
  const stats = auditStats(['stats']).rows;
  assert.ok(math.some(x=>x.n>0));
  for (const [j,x] of rows.entries()) {
    assert.equal(x.n,math[j].n+stats[j].n);
    assert.equal(x.base,math[j].base);
    assert.equal(x.base,stats[j].base);
    assert.equal(x.exam === 5, x.base === 5);
  }
});

test('先独立识别，后读取历史样本。只记录差异，不要求复刻旧判断', t => {
  const {rows} = auditStats([]);
  const titles = JSON.parse(readFileSync(new URL('./fixtures/stats-core-73e11c5.json',import.meta.url),'utf8'));
  assert.equal(new Set(titles).size,45);
  for (const title of titles) assert.equal(rows.filter(x=>x.title===title).length,1,title);
  const high = rows.filter(x=>x.representation==='高');
  for (const x of rows) assert.equal(x.evidenceTopic.reasons.length>0,x.representation==='高');
  const missing = titles.filter(title=>!high.some(x=>x.title===title));
  const added = high.filter(x=>!titles.includes(x.title));
  t.diagnostic(JSON.stringify({重合:titles.length-missing.length,遗漏:missing,新增:added.map(x=>x.title)}));
  const noBank = rows.map(x=>x.representation);
  assert.deepEqual(auditStats().rows.map(x=>x.representation),noBank);
});

test('同一标题改变网络支撑时允许降级，综合方法还需正文提供判断依据', () => {
  const {DATA,CATS,REL} = JSON.parse(readFileSync(new URL('../content/subjects/stats.json',import.meta.url),'utf8'));
  const cards = DATA.filter(c=>!c.archived);
  const index = new Map(cards.map(c=>[c.id,{parents:new Set(),children:new Set()}]));
  for (const {id} of cards) for (const {tag,to} of REL[id]||[]) {
    if (tag!=='前置') continue;
    index.get(to).children.add(id);
    index.get(id).parents.add(to);
  }
  const initial = identifyTopics(cards,index,CATS);
  assert.equal(initial.get('pb07').representation,'高');
  assert.equal(initial.get('ts05').representation,'高');
  index.get('pb07').children.clear();
  const changed = identifyTopics(cards.map(c=>c.id==='ts05'?{...c,back:''}:c),index,CATS);
  assert.notEqual(changed.get('pb07').representation,'高');
  assert.notEqual(changed.get('ts05').representation,'高');
});

function probe(edges, topics, cores = [], titles = {}) {
  const index = new Map(), labels = new Map();
  for (const [id,topic] of Object.entries(topics)) {
    index.set(id, {title:titles[id] ?? id, children:new Set(edges[id] || [])});
    labels.set(id, {topic, representation:cores.includes(id)?'高':'中'});
  }
  return assessFoundation('root',index,labels);
}

test('同主题平行拆分、汇合路径和同名表征不重复推高基础性', () => {
  const names = {root:'起点', a:'一', b:'一', c:'一', d:'一', e:'二', f:'二'};
  const edges = {root:['a','b','c','d'], a:['e'], b:['e'], c:['f']};
  const before = probe({root:['a'],a:['e']},names,['e']);
  const after = probe(edges,names,['e','f'],{e:'方差',f:'方差的定义'});
  assert.equal(before.foundation,'中');
  assert.equal(after.foundation,before.foundation);
  assert.deepEqual(after.support.cores,['e']);
  assert.equal(probe(edges,names,['e','f']).foundation,'高');
  assert.equal(probe({},names).foundation,'低');
});

test('关键前置只看三层，单一入口能通过主题广度提升', () => {
  const names = {root:'起点',a:'一',b:'二',c:'三',d:'四'};
  const chain = {root:['a'],a:['b'],b:['c'],c:['d']};
  assert.equal(probe(chain,names,['c','d']).foundation,'中');
  assert.deepEqual(probe({...chain,b:['c','d']},names).support.signals,['三层主题']);
  assert.deepEqual(probe({root:['a'],a:['b','c']},names).support.signals,['两层主题']);
});
