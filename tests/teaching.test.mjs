import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { constructStep,teachingStep,teachingTrack } from '../src/construct.mjs';

const load = path => JSON.parse(readFileSync(new URL('../content/'+path+'.json',import.meta.url),'utf8'));
const task = (sid,card,phase,g,rec={}) => teachingStep(constructStep(card,card,[],phase,{}),sid,card,rec,g);
const dsa=load('subjects/dsa');
const pack=dsa.DATA.find(c=>c.id==='dsa22');

test('知识类型优先使用卡级设计，普通卡不冒充分步推演',()=>{
  for(const [sid,type] of Object.entries({py:'procedure',math3:'reasoning',poem:'recite',social:'practice',kr:'language',politics:'concept'})) {
    assert.equal(teachingTrack(sid,pack),type);
    assert.equal(task(sid,pack,1).guide,undefined);
  }
  assert.equal(teachingTrack('dsa',pack,{track:'reasoning'}),'reasoning');
});
test('分步预测只对自评熟悉且未失败的卡开放，错后恢复完整依据',()=>{
  const g=dsa.GUIDED.dsa22;
  assert.equal(task('dsa',pack,1,g,{diagnosed:'yes'}).predict,true);
  assert.equal(task('dsa',pack,1,g,{diagnosed:'yes',fails:1}).predict,false);
  assert.equal(task('dsa',pack,3,g).maskAt,1);
  assert.equal(task('dsa',pack,3,g,{diagnosed:'yes'}).maskAt,2);
  assert.equal(task('dsa',pack,2,g).reference,g.check);
});
test('背诵按原行续写，独立回想不带提示',()=>{
  const poem=load('subjects/poem').DATA.find(c=>c.id==='pa034');
  const t=task('poem',poem,3,null,{diagnosed:'yes'});
  assert.equal(t.steps.map(x=>x.text).join('\n'),poem.back);
  assert.equal(t.hideTail,2);
  const recall=task('dsa',pack,5,dsa.GUIDED.dsa22);
  assert.equal(recall.prompt,pack.front);
  assert.equal(recall.reveal,pack.back);
  assert.equal(recall.choices,null);
});
test('全库教学条目定位有效卡，迁移问题和反馈独立于原文',()=>{
  for(const sid of load('manifest').subjects) {
    const s=load('subjects/'+sid),cards=new Map(s.DATA.filter(c=>!c.archived).map(c=>[c.id,c]));
    const all={...s.PRACTICE,...s.GUIDED};
    for(const [id,g] of Object.entries(all)) {
      assert.ok(cards.has(id)&&!(s.PRACTICE?.[id]&&s.GUIDED?.[id]),id);
      if(!g.transfer) continue;
      const c=cards.get(id),t=task(sid,c,4,g);
      assert.ok(g.transfer.length===2&&g.transfer.every(x=>typeof x==='string'&&x.trim()),id);
      assert.equal(t.prompt,g.transfer[0]);
      assert.equal(t.reason,g.transfer[1]);
      assert.notEqual(t.prompt,c.front);
      assert.notEqual(t.reason,c.back);
      assert.equal(t.choices,null);
    }
    for(const cat of Object.keys(s.CATS)) assert.ok(s.DATA.some(c=>!c.archived&&c.cat===cat&&all[c.id]?.transfer),sid+cat);
  }
});

test('全章具备完整推演、迁移与独立考核材料，抽背排除示范篇目',()=>{
  for (const sid of load('manifest').subjects) {
    const s=load('subjects/'+sid);
    const recite=['poem','sishu','wujing'].includes(sid);
    const prompts=new Set(Object.values({...s.PRACTICE,...s.GUIDED}).flatMap(g=>[g.ask,g.steps?.[0]?.[1],g.transfer?.[0]]));
    for(const cat of Object.keys(s.CATS)){
      const active=s.DATA.filter(c=>!c.archived&&c.cat===cat);
      const guided=active.map(c=>s.GUIDED?.[c.id]).filter(Boolean);
      assert.ok(guided.some(g=>g.steps?.length>=3&&g.transfer),sid+cat);
      if(recite) {
        assert.ok(active.some(c=>!s.GUIDED?.[c.id]&&!s.PRACTICE?.[c.id]&&c.back.trim()),sid+cat);
        continue;
      }
      const assessments=guided.filter(g=>g.assessment);
      assert.ok(assessments.length,sid+cat);
      for(const g of assessments){
        assert.ok(g.assessment.length===2&&g.assessment.every(v=>typeof v==='string'&&v.trim()),sid+cat);
        assert.ok(!prompts.has(g.assessment[0]),sid+cat);
        assert.notEqual(g.assessment[1],g.transfer[1],sid+cat);
      }
    }
  }
});

test('首次研读不预告迁移末步，改写的核对句也隐藏，重复推演只显示一次',async()=>{
  const {runInNewContext}=await import('node:vm');
  const source=readFileSync(new URL('../src/unified.mjs',import.meta.url),'utf8');
  const steps=runInNewContext(source.slice(source.indexOf('function readingSteps'),source.indexOf('function introduceCard'))+';readingSteps');
  const guide={steps:[['情境','原有材料。'],['依据','先看单位'],['重复','先看单位。'],['迁移核对','两成变成三成，相差十个百分点。']],
    transfer:['从 20% 到 30% 怎么说？','增加 10 个百分点。']};
  assert.deepEqual(steps(guide,'原有材料'),[['依据','先看单位']]);
  assert.equal(steps({steps:guide.steps},'原有材料').length,2);
  assert.equal(guide.steps.length,4);
  const real=load('subjects/xingce').GUIDED.xingcev711;
  assert.equal(steps(real,'').at(-1)[1],'数量增长但比重未变');
  assert.deepEqual(steps({steps:[['核对','变化量？零。']],transfer:['变化量？','零。']},''),[]);
});
