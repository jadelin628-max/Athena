import test from 'node:test';
import assert from 'node:assert/strict';
import { auditStats, examStars, orderTied, taskEvidence } from '../tools/audit-task-value.mjs';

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
  assert.deepEqual(summary.base, {byStarsFromOne:[106,33,150,63,39],direct:102,withPrerequisites:116});
  assert.deepEqual(summary.exam, {byStarsFromOne:[81,37,141,93,39],direct:132,withPrerequisites:144});
  assert.equal(byId.pb05.examPath,'前置');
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
