import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { joint, rate } from '../tools/stats-joint.mjs';
import { sections } from '../tools/stats-representation.mjs';

const {rows, summary} = joint();
const fives = a => a.filter(x => x.base === 5).map(x => x.id);
const byTitle = title => rows.find(x => x.title === title);

test('统计学主主题逐卡唯一，两个核心路径可重叠，历史样本只用于验收', t => {
  assert.equal(rows.length, 391);
  assert.equal(new Set(rows.map(x => x.id)).size, rows.length);
  for (const topic of sections.keys()) assert.ok(rows.some(x => x.topic === topic), topic);
  assert.ok(rows.every(x => x.heading && x.role && x.base != null));
  const {support, synthesis, both} = summary.core;
  assert.equal(fives(rows).length, support + synthesis - both);
  for (const x of rows) {
    assert.equal(x.base === 5, !!(x.support || x.synthesis));
    if (x.base === 5) assert.ok(x.match || x.goal);
  }
  assert.ok(byTitle('假设检验完整流程').synthesis);
  assert.ok(byTitle('独立同分布中心极限定理').synthesis);
  assert.ok(!byTitle('大数定律家族的区分').synthesis);
  const sample = JSON.parse(readFileSync(new URL('./fixtures/stats-core-73e11c5.json', import.meta.url)));
  const counts = sample.map(title => byTitle(title).base);
  t.diagnostic(JSON.stringify({summary, sample:counts.reduce((acc, n) => {
    acc[n] = (acc[n] || 0) + 1;
    return acc;
  }, {})}));
});

test('增强最多一次，不能独立评五星。双路径不重复加星', () => {
  for (const foundation of ['高','中','低']) for (const representation of ['高','中','低']) {
    for (const goal of ['', '综合']) for (const parents of [1,2]) {
      const input = {foundation, representation, goal, parents};
      const {basic} = rate(input);
      for (const transfer of ['高','中','未知']) for (const task of ['高','中','低','未知']) {
        const {base, exam} = rate({...input, transfer, task});
        assert.ok(basic <= base && base <= exam && exam <= basic + 1);
        assert.equal(exam === 5, basic === 5);
        if (task === '未知') assert.equal(base, exam);
        if (transfer === '未知') assert.equal(base, basic);
      }
    }
  }
});

test('去重范围、题库重复、缺失与撤去迁移证据的对照', t => {
  const repeated = joint({banks:['stats','math3','stats','math3']}).rows;
  assert.deepEqual(repeated, rows);
  for (const options of [{dedup:'none'}, {dedup:'direct'}, {}, {noTransfer:true},
    {banks:[]}, {banks:['stats']}, {banks:['math3']}]) {
    const run = joint(options).rows;
    assert.deepEqual(fives(run), fives(rows));
    if (options.banks) assert.deepEqual(run.map(x => x.base), rows.map(x => x.base));
    if (options.noTransfer) assert.ok(run.every(x => x.base === x.basic));
    t.diagnostic(JSON.stringify({options, high:run.filter(x => x.transfer === '高').length,
      baseChanged:run.filter((x,i) => x.base !== rows[i].base).length,
      examChanged:run.filter((x,i) => x.exam !== rows[i].exam).length}));
  }
});

test('逐节撤去教材代表性证据，原节待核，检查其他节的连带变化', t => {
  const affected = new Set(), lost = new Set();
  let pending = 0, worst = 0;
  for (const topic of sections.keys()) {
    const run = joint({missing:new Set([topic])}).rows;
    for (const [i,x] of run.entries()) {
      if (x.topic === topic) {
        assert.equal(x.base, null);
        assert.equal(x.exam, null);
        pending++;
      } else if (x.base !== rows[i].base) {
        affected.add(x.title);
        if (rows[i].base === 5) lost.add(x.title);
        worst = Math.max(worst, Math.abs(x.base - rows[i].base));
      }
    }
  }
  t.diagnostic(JSON.stringify({pending, affected:affected.size, lost:[...lost], worst}));
});
