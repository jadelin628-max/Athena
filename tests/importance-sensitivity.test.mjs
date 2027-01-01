import test from 'node:test';
import assert from 'node:assert/strict';
import {paths,sequence,reorder,reliability,study} from '../tools/importance-sensitivity.mjs';

const node=(id,band=5,...parents)=>({id,band,width:10,parents:new Set(parents)});

test('共享前置只计一次，目标已提前作为前置时不重计，成环拒绝估算',()=>{
  const r=node('r'), a=node('a',5,r), b=node('b',5,r);
  const order=[a,b,r], cache=paths(order);
  assert.deepEqual(sequence(order,cache),{cards:['r','a','b'],costs:[2,3,3]});
  r.parents.add(a);
  assert.throws(()=>paths(order),/前置环/);
});

test('强证据不越星级，保护每个前缀，等成本允许换位',()=>{
  const a=node('a'), b=node('b',5,node('p')), c=node('c',4);
  const order=[a,b,c], values=new Map([['b',.8],['c',1]]);
  assert.deepEqual(reorder(order,paths(order),values,'tie'),[b,a,c]);
  assert.deepEqual(reorder(order,paths(order),values,'guardTie'),order);
  b.parents.clear();
  assert.deepEqual(reorder(order,paths(order),values,'guardTie'),[b,a,c]);
});

test('跨库不重复增强，训练不读留出年份，单年、浓集和小样本降权',()=>{
  const refs=Array.from({length:40},(_,i)=>({source:'A',id:'x'+i%4,count:1,
    question:{school:'校',year:2010+i%5}}));
  const full=reliability(refs,16);
  assert.equal(full.evidence[0].factor,1);
  assert.equal(reliability(refs,16,2011).values.get('x0'),0);
  assert.deepEqual(reliability(refs,16,2013),reliability(refs.filter(x=>x.question.year<2013),16));
  assert.ok(reliability(refs.slice(0,20),16).evidence[0].factor<1);
  assert.equal(reliability(refs.map(x=>({...x,id:'x'})),16).evidence[0].factor,.5);
  assert.deepEqual(reliability([...refs,...refs.map(x=>({...x,source:'B'}))],16).values,full.values);
});

const result=study();
test('35 科同档选集不变，无题库冻结，单卷回退，统计学主干 117 张含前置 125 张',()=>{
  assert.equal(result.subjects.length,35);
  assert.equal(result.subjects.filter(x=>!x.full).length,22);
  assert.equal(result.subjects.filter(x=>x.folds?.length).length,10);
  for (const s of result.subjects.filter(x=>x.full)) {
    const base=s.full.results.base;
    const n=s.firstBand;
    for (const x of Object.values(s.full.results)) {
      assert.deepEqual(new Set(x.order),new Set(base.order));
      assert.deepEqual(new Set(x.order.slice(0,n)),new Set(base.order.slice(0,n)));
      if (!s.folds.length) assert.deepEqual(x.order,base.order);
    }
    if (s.sid==='stats') {
      assert.equal(n,62);
      assert.equal(base.order.length,117);
      assert.equal(base.checkpoints[2].budget,125);
    }
  }
});

test('每一训练折的完整覆盖相同，保护方案在所有前缀均不超支，留出题不混入全量评估',()=>{
  for (const s of result.subjects.filter(x=>x.full)) {
    for (const fold of [s.full,...s.folds]) for (const [v,x] of Object.entries(fold.results)) {
      assert.equal(x.checkpoints[2].coverage,fold.results.base.checkpoints[2].coverage);
      assert.equal(x.checkpoints[2].extra,0);
      if (v.startsWith('guard')) assert.equal(x.overruns,0);
      if (fold===s.full) assert.equal(x.area,null);
      else assert.ok(x.area>=0 && x.area<=x.checkpoints[2].coverage+1e-6);
    }
  }
});
