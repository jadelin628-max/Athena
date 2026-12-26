import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {mergeQueues} from '../src/queues.mjs';
import {isPrereqTag} from '../src/relations.mjs';

const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const browse = read('src/browse.mjs');
const ctx = vm.createContext({isPrereqTag});
vm.runInContext(browse.slice(browse.indexOf('// ===== BEGIN TESTABLE prereq'),browse.indexOf('// ===== END TESTABLE prereq'))+
  read('src/unified.mjs')+'\nthis.domains=studyDomains;',ctx);
const subjects=JSON.parse(read('content/manifest.json')).subjects;
test('每科唯一归类，所有目标都能启动',()=>{
  assert.deepEqual(Object.values(ctx.domains).flat().sort(),subjects.slice().sort());
  for(const ids of vm.runInContext('Object.values(studyGoals)',ctx)) {
    assert.ok(ids.length>1 && ids.every(id=>subjects.includes(id)));
  }
  assert.equal(ctx.chooseCourse(['mon','macro','inv'],[{sid:'inv',due:3}],'mon'),'inv');
});
test('固定重点卡扰动，比较各科前置次序及卡片守恒',()=>{
  let base=0,after=0,total=0;
  for(const sid of subjects){
    const {DATA,REL}=JSON.parse(read('content/subjects/'+sid+'.json'));
    const all=DATA.filter(f=>!f.archived).map(f=>f.id);
    const batch=ctx.prereqOrder(all,REL,()=>false);
    const edges=all.flatMap(id=>ctx.prereqOf(id,REL).map(p=>[id,p]));
    function inversions(seq) {
      const rank=new Map(seq.map((id,i)=>[id,i]));
      return edges.filter(([a,b])=>rank.get(a)<rank.get(b)).length;
    }
    for(let k=0;k<5;k++){
      const baseline=mergeQueues(batch.filter((_,i)=>i%5===k),batch);
      const result=ctx.unifiedOrder(baseline,REL,()=>'new',{},'review');
      assert.deepEqual([...result].sort(),all.slice().sort());
      base+=inversions(baseline);after+=inversions(result);total+=edges.length;
    }
  }
  console.log({total,base,after});
  assert.ok(after<base);
  assert.equal(after,0);
});
test('到期、首次、隔卡回忆、孤卡和环路',()=>{
  const state=id=>id==='r'?'review':'new';
  const sorted=(ids,gap,now=1)=>[...ctx.unifiedOrder(ids,{a:[{tag:'前置',to:'b'}],b:[{tag:'前置',to:'a'}]},state,{x:{gap,at:0}},'review',now)];
  assert.deepEqual(sorted(['x','a','r'],0),['r','a','x']);
  assert.deepEqual(sorted(['a','x','r'],2),['r','x','a']);
  assert.deepEqual(sorted(['a','x'],0,90000),['x','a']);
  assert.deepEqual(sorted(['x'],0),['x']);
  for(const order of ['review','new']) assert.deepEqual([...ctx.unifiedOrder(['r','s','t'],{},id=>({r:'review',s:'learning',t:'relearning'})[id],{},order)],['s','t','r']);
  assert.equal(new Set(sorted(['a','b'],0)).size,2);
});
