import test from 'node:test';
import assert from 'node:assert/strict';
import {signals, compare, overview} from '../tools/compare-importance.mjs';

const result=compare();
const find=sid=>result.subjects.find(x=>x.sid===sid);

test('留出当年和未来证据完全隔离，多标签分摊后仍保留弱来源折扣',()=>{
  const refs=[2019,2020,2021,2022,2023].map(year=>({source:'a',question:{school:'A',year},id:'x',count:1}));
  const multi={source:'a',question:{school:'A',year:2019},id:'y',count:4};
  const sample=[...refs,multi];
  assert.deepEqual(signals(sample,true,2021),signals([refs[0],refs[1],multi],true));
  assert.equal(signals(sample,true,2020).values.get('x'),0);
  assert.equal(signals(sample,true,2021).values.get('x'),.25);
  assert.equal(signals(sample,true).values.get('x'),1);
  assert.ok(signals(sample,true).values.get('y') < signals(sample,false).values.get('y'));
});

test('全部科目、两种计数和五档权重，固定选量、前置闭包与覆盖边界',()=>{
  assert.equal(result.subjects.length,35);
  assert.equal(overview(result).length,70);
  assert.deepEqual(result.caps,[0,.05,.1,.15,.2]);
  for (const {modes,count,size} of result.subjects) {
    assert.equal(modes.length,2);
    assert.deepEqual(modes[0].scenarios[0],modes[1].scenarios[0]);
    for (const m of modes) for (const x of m.scenarios) {
      assert.equal(x.added.length,x.removed.length);
      assert.ok(x.withParents>=count && x.withParents<=size);
      for (const n of [x.coverage,x.perQuestion]) {
        if (!m.folds.length) assert.equal(n,null);
        else assert.ok(Number.isFinite(n) && n>=0 && n<=1);
      }
    }
  }
});

test('无题库及单卷回退，统计试点使用教材主干，数三跨科标签只增强归属科目',()=>{
  assert.equal(result.subjects.filter(x=>x.source==='冻结').length,22);
  for (const s of result.subjects.filter(x=>x.source==='冻结'||['dsa','games','cognition'].includes(x.sid))) {
    for (const m of s.modes) for (const x of m.scenarios) assert.equal(x.meanShift,0);
  }
  const stats=find('stats');
  assert.equal(stats.count,117);
  assert.equal(stats.modes[0].scenarios[0].withParents,125);
  assert.deepEqual(stats.modes[0].evidence.map(x=>x.source).sort(),['math3','stats']);
  assert.equal(find('math3').modes[0].evidence.length,1);
  assert.ok(stats.modes[1].scenarios[1].meanShift>0);
});
