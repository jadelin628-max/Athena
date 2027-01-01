import test from 'node:test';
import {readFileSync} from 'node:fs';
import {identifyTopics} from '../tools/stats-representation.mjs';
import assert from 'node:assert/strict';
import { assessTransfer, assessFoundation, auditStats, examStars, orderTied, taskEvidence } from '../tools/audit-task-value.mjs';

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
  // pb18-2 改用示性变量与协方差后，nc27 的后继减少，仍在前置闭包内。
  assert.equal(byId.nc27.base,3);
  assert.deepEqual(summary.base, {byStarsFromOne:[105,33,140,68,45],direct:113,withPrerequisites:122});
  assert.deepEqual(summary.exam, {byStarsFromOne:[81,37,134,94,45],direct:139,withPrerequisites:147});
  assert.deepEqual(summary.transfer, {高:12, 中:65, 低:0, 未知:314});
  assert.equal(rows.filter(x=>x.application.onlyMethods).length,14);
  assert.equal(rows.reduce((n,x)=>n+x.application.count,0),174);
  assert.equal(rows.reduce((n,x)=>n+x.application.overlap.length,0),115);
  for (const {application:e} of rows) {
    const sources = [...e.methods, ...e.scenarios.flatMap(g=>g.sources)];
    assert.equal(sources.length,e.count);
    assert.equal(new Set(sources).size,e.count);
  }
  assert.equal(byId.pb06.transfer,'高');
  assert.equal(byId.mv04.application.shared,true);
  assert.equal(byId.mv04.transfer,'高');
  assert.equal(byId.test06.transfer,'中');
  assert.equal(byId.test07.transfer,'中');
  assert.deepEqual(byId.test07.application.scenarios.flatMap(g=>g.sources),['jj03']);
  assert.equal(byId.rv15.transfer,'未知');
  assert.equal(byId.rv15.application.onlyMethods,true);
  assert.equal(byId.pb04.application.shared,true);
  assert.equal(byId.pb04.transfer,'高');
  assert.deepEqual(summary.foundation, {高:71, 中:121, 低:199});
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
    assert.equal(x.transfer,math[j].transfer);
    assert.equal(x.transfer,stats[j].transfer);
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

test('同主题相同前置组合只计一次，方法卡不能单独升档或凑足场景', () => {
  const uses = new Set();
  const index = new Map([['principle',{uses,children:new Set(['a','b'])}]]);
  const topics = new Map();
  const result = () => assessTransfer('principle',index,topics);
  function add(id,topic,parents=[],method=false,title=id) {
    index.set(id,{title,parents:new Set(parents)});
    topics.set(id,{topic,method});
    uses.add(id);
  }
  assert.equal(result().transfer,'未知');
  add('guide','其他',[],true);
  assert.equal(result().application.onlyMethods,true);
  assert.equal(result().transfer,'未知');
  add('a','甲',['principle','other']);
  add('b','甲',['other','principle']);
  add('c','甲',[],false,'方差');
  add('d','甲',[],false,'方差的定义');
  assert.deepEqual(result().application.scenarios.map(g=>g.sources),[['a','b'],['c','d']]);
  assert.equal(result().transfer,'中');
  add('e','甲');
  assert.equal(result().transfer,'中');
  add('f','乙');
  assert.equal(result().transfer,'高');
  assert.equal(result().application.breadth,2);
  assert.deepEqual(result().application.overlap,['a','b']);
});
