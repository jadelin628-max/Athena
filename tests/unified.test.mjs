import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {simulate} from '../tools/stats-route.mjs';
import {mergeQueues} from '../src/queues.mjs';
import {isPrereqTag} from '../src/relations.mjs';

const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const browse = read('src/browse.mjs');
const ctx = vm.createContext({isPrereqTag});
vm.runInContext(browse.slice(browse.indexOf('// ===== BEGIN TESTABLE prereq'),browse.indexOf('// ===== END TESTABLE prereq'))+
  read('src/outcomes.mjs')+read('src/unified.mjs')+'\nthis.domains=studyDomains;',ctx);
const subjects=JSON.parse(read('content/manifest.json')).subjects;
test('每科唯一归类，所有目标都能启动',()=>{
  assert.deepEqual(Object.values(ctx.domains).flat().sort(),subjects.slice().sort());
  for(const ids of vm.runInContext('Object.values(studyGoals)',ctx)) {
    assert.ok(ids.length>1 && ids.every(id=>subjects.includes(id)));
  }
  assert.equal(ctx.chooseCourse(['mon','macro','inv'],[{sid:'inv',due:3}],'mon'),'inv');
});
test('固定重点卡扰动，比较各科前置次序及卡片守恒',()=>{
  let base=0,after=0,total=0,prior=0,current=0,count=0;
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
      const result=ctx.unifiedOrder(baseline,REL,()=>'new',{},'review',1,batch.filter((_,i)=>i%5===k));
      const previous=ctx.unifiedOrder(batch,REL,()=>'new',{},'review');
      const targets=new Set(batch.filter((_,i)=>i%5===k));
      const positions=seq=>seq.reduce((n,id,i)=>n+(targets.has(id)?i+1:0),0);
      prior+=positions(previous);
      const resumed=ctx.unifiedOrder(batch,REL,()=>'new',{},'review',1,[...targets]);
      assert.equal(inversions(resumed),0);
      current+=positions(resumed);
      count+=targets.size;
      assert.deepEqual([...result].sort(),all.slice().sort());
      base+=inversions(baseline);after+=inversions(result);total+=edges.length;
    }
  }
  console.log({total,base,after,count,previousMean:prior/count,currentMean:current/count});
  assert.ok(current<prior);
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

test('复习窗口边界、重复评分、撤回、自测、未标记与删卡',()=>{
  const day=86400000;
  const event=(cid,d,r=3,k='k')=>({cid,t:100+d*day,r,k,st:d===0?0:2});
  const log={revlogs:[event('a',0),event('a',1,1),event('a',1.1),event('a',7),event('b',0),event('b',1,1,'q'),event('b',2),event('b',9),event('c',0),event('c',1),event('d',0)].reverse()};
  const marks={a:{read:true,t:100,r:3,seconds:15},b:{read:false,t:100,r:3}};
  const report=()=>ctx.outcomeRows(log,marks,10*day,new Set(['a','b','c']));
  assert.deepEqual(Array.from(report()[0].windows[0]),[0,1,1]);
  assert.deepEqual(Array.from(report()[0].windows[1]),[1,1,1]);
  assert.deepEqual(Array.from(report()[1].windows[0]),[0,0,1]);
  assert.equal(report()[1].windows[1][1],0);
  assert.equal(report()[2].first,1);
  assert.equal(report()[0].recalled,1);
  log.revlogs=log.revlogs.filter(r=>r.cid!=='d');
  log.revlogs.push(event('d',0,1));
  const again=ctx.outcomeRows(log,{d:{read:true,t:100,r:1}},10*day,new Set(['d']));
  assert.equal(again[0].first,1);
  assert.equal(again[0].recalled,0);
  log.revlogs.pop();
  log.revlogUndos={[(100+day)+'|a|1']:1};
  assert.equal(report()[0].windows[0][0],1);
  log.revlogUndos['100|a|3']=1;
  assert.equal(report()[0].first,0);
});
test('计划分钟守恒，优先级、临期和到期复习',()=>{
  const ids=['a','b','c'];
  const b={minutes:61,courses:{a:{weight:2},b:{weight:2,date:'2027-03-01'}}};
  const targets=ctx.dailyTargets(ids,b,'2027-03-01');
  assert.equal(Object.values(targets).reduce((a,b)=>a+b),61);
  assert.ok(targets.b>targets.a&&targets.a>targets.c);
  assert.equal(ctx.chooseCourse(ids,[{sid:'c',due:1}],'a',b,'2027-03-01'),'c');
  assert.equal(ctx.chooseCourse(ids,[{sid:'b',min:60}],'a',b,'2027-03-01'),'c');
  assert.equal(ctx.dailyTargets(ids,{...b,minutes:3},'2027-04-01').b,1);
});
test('重点卡向前追溯严格依赖，不新增批外卡，不跨过已读节点',()=>{
  const links={target:[{tag:'前置',to:'x'},{tag:'对比',to:'other'}],x:[{tag:'前置',to:'base'}],base:[{tag:'前置',to:'outside'}]};
  const order=read=>[...ctx.unifiedOrder(['other','target','x','base'],links,()=>'new',read,'review',20,['target'])];
  assert.equal(order({})[0],'base');
  assert.equal(order({x:{gap:0,at:10}})[0],'target');
  assert.ok(!order({}).includes('outside'));
});

test('先新学时，刚研读且仍在等待的卡可用到期复习穿插',()=>{
  const order=(ids,gap,now=1200)=>Array.from(ctx.unifiedOrder(ids,{},id=>id==='due'?'review':'new',{x:{at:1000,gap}},'new',now));
  assert.deepEqual(order(['x','due','fresh'],0),['fresh','due','x']);
  assert.deepEqual(order(['x','due'],1),['due','x']);
  assert.deepEqual(order(['x','due'],2),['x','due']);
  assert.deepEqual(order(['x','due'],0,91000),['x','due']);
  assert.deepEqual(order(['x'],0),['x']);
});
test('重建会话时，已研读的多层路径不会被无关根卡挤出每日上限',()=>{
  const rel={b:[{tag:'前置',to:'a'}],c:[{tag:'前置',to:'b'}]};
  const read={a:{at:20,gap:1},b:{at:30,gap:0}};
  const pool=['z','c','b','a'];
  const ordered=ctx.prereqOrder(pool,rel,id=>!!read[id]);
  assert.deepEqual(Array.from(ctx.resumeBatch(ordered,read,2)),['a','b']);
  assert.deepEqual(Array.from(ctx.resumeBatch(ordered,read,0)),[]);
  assert.deepEqual(Array.from(ctx.resumeBatch(ordered,read,4)),['a','b','z','c']);
  assert.deepEqual(pool,['z','c','b','a']);
});
test('重点路径按依赖闭包连续排列，不将同类或应用边当作前置',()=>{
  const rel={goal:[{tag:'前置',to:'mid'},{tag:'应用',to:'other'}],mid:[{tag:'前置',to:'root'}]};
  const ids=['other','goal','mid','root'];
  assert.deepEqual(Array.from(ctx.unifiedOrder(ids,rel,()=>'new',{},'review',0,['goal'])),['root','mid','goal','other']);
});

test('穿插两张独立评分可回想，同卡去重，撤回和自测不算，重放不污染持久状态',()=>{
  const read={a:{at:100,gap:0},b:{at:110,gap:0}};
  const log={revlogs:['a','b','b','c','d'].map((cid,i)=>({cid,t:120+i,r:3,k:cid==='d'?'q':'k'}))};
  const run=()=>ctx.recallSpacing(read,log,200);
  assert.equal(run().a.gap,2);
  const next=()=>[...ctx.unifiedOrder(['x','a'],{},()=> 'new',run(),'new',200)];
  assert.deepEqual(next(),['a','x']);
  log.revlogUndos={'123|c|3':1};
  assert.equal(run().a.gap,1);
  assert.deepEqual(next(),['x','a']);
  assert.equal(read.a.gap,0);
});

test('全科混合学习重放：两次复习填补研读间隔，重开后不遗漏待回忆卡',()=>{
  let runs=0;
  for(const sid of subjects){
    const {DATA,REL}=JSON.parse(read('content/subjects/'+sid+'.json'));
    const all=DATA.filter(c=>!c.archived).map(c=>c.id);
    const batch=[...ctx.prereqOrder(all,REL,()=>false)];
    for(let i=0;i<5;i++){
      const [a,b,c,...fresh]=batch.slice(i,i+10);
      if(!fresh.length) continue;
      const read={[a]:{at:1000,gap:0}};
      const log={revlogs:[b,c].map((cid,k)=>({cid,t:1100+k,r:3,k:'k'}))};
      const resumed=ctx.resumeBatch([...fresh,a],read,4);
      const first=marks=>ctx.unifiedOrder(resumed,REL,()=> 'new',marks,'new',1500)[0];
      assert.notEqual(first(read),a);
      assert.equal(first(ctx.recallSpacing(read,log,1500)),a);
      assert.equal(resumed.length,Math.min(4,fresh.length+1));
      runs++;
    }
  }
  assert.equal(runs,subjects.length*5);
});

test('空白进度下，截断与统一入口沿同一入门路线，跨日保留已研读卡',()=>{
  for (const [sid,start] of [['math3',['lim23','lim23-q2','lim18','lim19','ext03']],['kr',['ys02','ys04','ys05','ys06','ys07']]]) {
    const {DATA,REL}=JSON.parse(read('content/subjects/'+sid+'.json'));
    const ids=DATA.filter(f=>!f.archived).map(f=>f.id).reverse();
    const ranked=ctx.prereqOrder(ids,REL,()=>false);
    const ordered=[...ctx.courseOrder(ranked,REL,sid)];
    assert.deepEqual(ordered.slice(0,5),start);
    const at=new Map(ordered.map((id,i)=>[id,i]));
    for(const id of ordered) for(const p of ctx.prereqOf(id,REL))
      if(at.has(p)) assert.ok(at.get(p)<at.get(id),id+' 先于 '+p);
    const batch=ordered.slice(0,10).reverse();
    const run=(read,focus=[])=>[...ctx.unifiedOrder(['due',...batch],REL,id=>id==='due'?'review':'new',read,'review',86400000,batch,sid,focus)];
    assert.deepEqual(run({}).slice(0,6),['due',...start]);
    assert.equal(run({[start[1]]:{at:1,gap:0}})[1],start[1]);
    assert.equal(new Set(run({})).size,11);
  }
});
test('主动选择的目标先补两支前置，独立词条和批外节点不被强行加入',()=>{
  const rel={goal:['a','b','outside'].map(to=>({tag:'前置',to})),b:[{tag:'前置',to:'root'}]};
  const ids=['word','goal','b','a','root'];
  const seq=[...ctx.courseOrder(ctx.prereqOrder(ids,rel,()=>false),rel,'kr',[],['goal'])];
  assert.deepEqual(seq,['a','root','b','goal','word']);
});

test('统计学实际新卡队列跨日、跨阶段，保留续学和用户重点的依赖路径',()=>{
  const app=vm.createContext({window:{},isPrereqTag});
  vm.runInContext(read('data/stats.js')+browse.slice(browse.indexOf('// ===== BEGIN TESTABLE prereq'),
    browse.indexOf('// ===== END TESTABLE prereq'))+read('src/unified.mjs'),app);
  const {REL}=app.window.SUBJECTS.stats;
  const expected=simulate().rows.map(r=>r.id);
  assert.deepEqual([...app.window.ATHENA_STATS_ROUTE],expected);
  const seen=new Set(), learned=id=>seen.has(id);
  const newIds=()=>expected.filter(id=>!seen.has(id)).reverse();
  while (seen.size<expected.length) {
    const batch=app.courseOrder(app.prereqOrder(newIds(),REL,learned),REL,'stats').slice(0,11);
    const tail=app.unifiedOrder([...batch].reverse(),REL,()=> 'new',{},'review',0,[],'stats');
    assert.deepEqual([...tail],expected.slice(seen.size,seen.size+11));
    for(const id of tail) seen.add(id);
  }
  const ordered=app.courseOrder(expected,REL,'stats',[expected[1]],['ss10']);
  assert.equal(ordered[1],expected[1]);
  assert.ok(ordered.indexOf('jj02')<ordered.indexOf('ss10'));
  assert.ok(ordered.indexOf('ss10')<expected.indexOf('ss10'));
  assert.equal(new Set(ordered).size,expected.length);
  assert.deepEqual([...app.courseOrder(['mine','stbase1'],{},'stats')],['stbase1','mine']);
});

import {fsrsInitStability,fsrsInitDifficulty,fsrsShortTermStability,fsrsRetention,fsrsInterval,fsrsSuccessStability,fsrsDifficulty} from '../src/fsrs-core.mjs';
import {simulateExamRetention} from '../src/stats.mjs';

function planContext(settings={}) {
  const storage=new Map(), session=new Map();
  const disk=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)});
  const prefs={dailyNew:10,examDate:'',goalTitle:'考试',fdr:0.9,scope:{}};
  const db={settings,cards:{},log:{}};
  const state=vm.createContext({
    DB:db, currentSubjectId:'math3', DAY:86400000, fsrsRetention,simulateExamRetention,
    Date:class extends Date { static now(){return +new Date('2026-05-01T12:00:00');} },
    fsrsInitStability,fsrsInitDifficulty,fsrsShortTermStability,fsrsInterval,fsrsDifficulty,fsrsSuccessStability,
    repairRead:()=>[],
    masteryWeight:(id,sid)=>id==='a'?3:1, localStorage:disk(storage),sessionStorage:disk(session),
    subjectList:()=>({math3:{},stats:{}}),loadGlobalPrefs:()=>prefs,
    prefGet:k=>settings[k]??prefs[k],prefDefaults:()=>prefs,todayStr:()=>'2026-05-01',
    subjectActiveCardIds:()=>({a:true,b:true})
  });
  const backup=read('src/backup.mjs'), store=read('src/store.mjs'), learn=read('src/learn.mjs');
  vm.runInContext(backup.slice(backup.indexOf('function validPlanDate'),backup.indexOf('function backupObject'))+
    store.slice(store.indexOf('  function dailyNewLimit'),store.indexOf('  function prefDefaults'))+
    store.slice(store.indexOf('  function prefResolveScope'),store.indexOf('  // ===== END TESTABLE pref scope'))+
    learn.slice(learn.indexOf('  function goalTitle'),learn.indexOf('  function countdownDays'))+
    learn.slice(learn.indexOf('  function fmtDate'),learn.indexOf('  function todayStr'))+
    read('src/unified.mjs')+read('src/plans.mjs')+read('src/forecast.mjs').replace(/^export .*$/m,''),state);
  return state;
}
test('计划迁移只写配置，科目上限、权重、大额目标和冲突日期均保留，重复读取不再迁移',()=>{
  const ctx=planContext({dailyNew:500,examDate:'2027-01-01'});
  const disk=ctx.localStorage;
  disk.setItem('athena_courses_v1','["math3","stats","math3"]');
  disk.setItem('athena_budget_v1',JSON.stringify({minutes:71,courses:{stats:{weight:3,date:'2027-02-01'}}}));
  disk.setItem('athena_rotate_v1','true');
  const old=JSON.stringify({settings:{dailyNew:0},cards:{x:{stab:27,notes:'原笔记'}},log:{mastery:{yesterday:8}}});
  disk.setItem('stats_formula_srs_v1',old);
  const p=ctx.planBook().items[0];
  assert.deepEqual([p.fresh,p.minutes,p.rotate,p.date,p.conflict,p.subjects.length,p.subjects[1].weight],[500,71,true,'',true,2,3]);
  assert.equal(disk.getItem('stats_formula_srs_v1'),old);
  assert.equal(ctx.planBook().items.length,1);
  ctx.savePlans({selected:'',items:[]});
  assert.equal(ctx.planBook().items.length,0);
  disk.setItem('athena_plans_v1','{broken');
  assert.equal(ctx.planBook(),null);
  assert.equal(disk.getItem('athena_plans_v1'),'{broken');
});
test('同科多计划共享去重计数，撤销、跨日、自测、重做和同日步进不重复计入',()=>{
  const ctx=planContext({dailyNew:10,examDate:'2028-01-01'}), t=+new Date('2026-05-01T12:00:00');
  const entry=(cid,st,k='k',at=t)=>({cid,st,k,t:at,r:2});
  ctx.DB.log={revlogs:[entry('a',0),entry('a',1),entry('b',2),entry('b',3),entry('c',2,'w'),
    entry('d',2,'q'),entry('x',2),entry('y',2,'k',t-86400000)],revlogUndos:{[t+'|x|2']:1}};
  const p={...ctx.emptyPlan(),id:'one',fresh:50,subjects:[{sid:'math3',weight:150},{sid:'stats',weight:100}]};
  const q={...p,id:'two',date:'2029-01-01',subjects:[{sid:'math3',weight:150}]};
  ctx.savePlans({items:[p,q],selected:p.id});
  const rows=[{sid:'math3',min:18,due:0},{sid:'stats',min:0,due:0}];
  const before=JSON.stringify(ctx.DB);
  for (const plan of [p,q]) {
    ctx.sessionStorage.setItem('athena_running_plan_v1',plan.id);
    assert.equal(ctx.examDateObj()?.getFullYear()??null,plan===p?null:2029);
    const r=ctx.planRows(plan,rows)[0];
    assert.deepEqual([r.fresh,r.review,r.newGoal,r.cap,r.min],[1,1,plan===p?30:50,10,18]);
  }
  ctx.sessionStorage.removeItem('athena_running_plan_v1');
  assert.equal(ctx.examDateObj().getFullYear(),2028);
  assert.equal(JSON.stringify(ctx.DB),before);
});
test('可提取性按已学重要度汇总，日期只影响准备度，两端分母含未学卡，模拟不改原卡',()=>{
  const ctx=planContext(), now=+new Date('2026-05-01T12:00:00'), day=86400000;
  Object.assign(globalThis,{DAY:day,dayStart:t=>new Date(t).setHours(0,0,0,0),fsrsRetention,fsrsInterval,fsrsSuccessStability,fsrsDifficulty});
  const cards={a:Object.freeze({state:'review',lastR:now-10*day,stab:10,diff:5,due:now-day}),
    b:{state:'learning',lastR:now,stab:2},c:{state:'new'}};
  const metrics=(date,time=now)=>ctx.subjectIndicators(['a','b','c','d'],cards,'math3',time,date,0.9);
  const m=metrics('2026-06-01');
  assert.equal(m.progress,50);
  assert.equal(m.median,6);
  assert.ok(Math.abs(m.memory-92.5)<1e-8);
  assert.equal(m.memory,metrics('').memory);
  assert.equal(metrics('').low,null);
  assert.equal(metrics('2026-04-30').high,null);
  assert.ok(metrics('',now+day).memory<m.memory);
  assert.ok(m.low<m.high && m.high<=100*4/6);
  assert.equal(ctx.planAverage([{weight:150,memory:90},{weight:100,memory:40},{weight:100,memory:null}],'memory'),70);
  assert.equal(ctx.recallAt({state:'review',stab:5},now),null);
});

test('本机计划编辑只递增实际变化字段，切换不推送，旧表单不能覆盖新版本或复活删除项',()=>{
  const ctx=planContext(), notifications=[];
  let pushes=0;
  ctx.scheduleSyncPush=()=>pushes++;
  ctx.toast=t=>notifications.push(t);
  const first={...ctx.emptyPlan(),id:'x',subjects:[{sid:'math3',weight:1}]};
  const second={...first,id:'y'};
  assert.equal(ctx.savePlans({items:[first,second],selected:'x'}),true);
  const initial=ctx.planBook();
  assert.equal(pushes,1);
  assert.equal(ctx.savePlans({...initial,selected:'y'},initial),true);
  assert.equal(pushes,1);
  const base=ctx.planBook();
  const edit=structuredClone(base);
  edit.items[0].minutes=120;
  edit.items[0].subjects[0].weight=150;
  edit.items[0].mode='考试分值';
  assert.equal(ctx.savePlans(edit,base),true);
  const versions=ctx.planBook().items[0].versions;
  assert.deepEqual([versions.minutes,versions.mode,versions.fresh],[2,2,1]);
  assert.equal(pushes,2);
  assert.equal(ctx.savePlans({items:[second],selected:'y'},ctx.planBook()),true);
  assert.deepEqual([...ctx.planBook().deleted],['x']);
  assert.equal(ctx.savePlans(edit,base),false);
  assert.equal(notifications.length,1);
  assert.equal(ctx.planBook().items.length,1);
  assert.equal(pushes,3);
});

test('跨科预算扣除超时部分，缺一科计时不重分权重，单科视图保持计划配额',()=>{
  const c=planContext(), p={...c.emptyPlan(),date:'2026-05-01',minutes:10,
    subjects:[{sid:'math3',weight:1},{sid:'stats',weight:1}]};
  const rows=[{sid:'math3',min:9,due:0},{sid:'stats',min:0,due:0}];
  const log={studyTime:{},revlogs:[]};
  for (const d of ['2026-04-28','2026-04-29','2026-04-30']) {
    log.studyTime[d]=240000;
    for (let cid=0;cid<4;cid++) log.revlogs.push({cid,k:'k',r:3,t:+new Date(d+'T12:00:00')});
  }
  c.localStorage.setItem('stats_formula_srs_v1',JSON.stringify({cards:{},log}));
  const all=c.planRows(p,rows);
  assert.equal(all[0].todayMinutes,0);
  assert.equal(all[1].todayMinutes,1);
  assert.equal(all[1].budget.fresh,1);
  assert.equal(all[1].budgeted,c.planRows(p,rows,'stats')[0].budgeted);
  assert.match(c.readinessSummary(all),/计时样本不足/);
  c.DB.log=log;
  const measured=c.planRows(p,rows);
  assert.equal(measured[0].budgeted,0);
  assert.equal(c.planAverage(measured,'budgeted'),measured[1].budgeted/2);
  assert.doesNotMatch(c.readinessSummary(measured),/不足/);
});

test('35 科通用和备考实际队列能逐批走完，保留入门、篇目和必要前置',()=>{
  const app=vm.createContext({window:{},isPrereqTag,runningPlan:()=>({purpose:app.purpose})});
  vm.runInContext(browse.slice(browse.indexOf('// ===== BEGIN TESTABLE prereq'),
    browse.indexOf('// ===== END TESTABLE prereq'))+read('src/unified.mjs'),app);
  let changed=0;
  for (const sid of subjects) {
    vm.runInContext(read('data/'+sid+'.js'),app);
    const {DATA,REL,ORDER}=app.window.SUBJECTS[sid];
    const ids=DATA.filter(c=>!c.archived).map(c=>c.id);
    const routes=['系统学习','考试备考'].map(purpose=>{
      app.purpose=purpose;
      const ranked=app.prereqOrder(ids.slice().reverse(),REL,()=>false);
      const order=[...app.courseOrder(ranked,REL,sid)];
      assert.equal(order.length,ids.length);
      assert.deepEqual(new Set(order),new Set(ids));
      const seen=new Set();
      for (let i=0;i<order.length;i+=17) {
        const batch=order.slice(i,i+17);
        const tail=app.unifiedOrder([...batch].reverse(),REL,()=>'new',{},'review',0,[],sid);
        assert.deepEqual([...tail],batch,sid+' '+purpose+' '+i);
        for (const id of tail) {
          for (const p of app.prereqOf(id,REL)) assert.ok(seen.has(p),sid+' '+id+' 缺少 '+p);
          seen.add(id);
        }
      }
      return order;
    });
    const [base,exam]=routes;
    if (['poem','sishu','wujing'].includes(sid)) {
      assert.deepEqual(base,[...DATA].filter(c=>!c.archived)
        .sort((a,b)=>ORDER.indexOf(a.cat)-ORDER.indexOf(b.cat)).map(c=>c.id));
    }
    if (sid==='kr') assert.deepEqual(base.slice(0,3),['ys02','ys04','ys05']);
    if (sid==='math3') assert.deepEqual(base.slice(0,3),['lim23','lim23-q2','lim18']);
    if (['dsa','games','cognition','kr','wujing'].includes(sid)) assert.deepEqual(exam,base);
    if (exam.some((id,i)=>base[i]!==id)) changed++;
  }
  assert.ok(changed>0);
});

test('升级时保留已引入名额，已研读先回想，已评分不作新卡，临时重点仅提前批内路径',()=>{
  const app=vm.createContext({window:{ATHENA_ROUTES:{demo:{base:['other','root','new','old'],exam:['root','new','other','old']}}},
    runningPlan:()=>({purpose:app.purpose}),isPrereqTag});
  vm.runInContext(browse.slice(browse.indexOf('// ===== BEGIN TESTABLE prereq'),
    browse.indexOf('// ===== END TESTABLE prereq'))+read('src/unified.mjs'),app);
  const rel={new:[{tag:'前置',to:'root'}]}, ids=['new','old','root','other'];
  assert.deepEqual([...app.courseOrder(ids,rel,'demo',[],[],['rated','old'])],['old','other','root','new']);
  assert.deepEqual([...app.courseOrder(ids,rel,'demo',[],['new'])],['root','new','other','old']);
  app.purpose='考试备考';
  assert.deepEqual([...app.courseOrder(ids,rel,'demo')],['root','new','other','old']);
  const state=id=>id==='due'?'review':'new';
  const exposed={old:{at:1,gap:2}};
  const one=app.courseOrder(ids,rel,'demo',['new'],[],['new'],{new:{at:1,gap:2}}).slice(0,1);
  assert.deepEqual([...one],['new']);
  assert.deepEqual([...app.unifiedOrder(['due',...ids],rel,state,exposed,'review',100000,[],'demo')],['due','old','root','new','other']);
  assert.deepEqual(exposed,{old:{at:1,gap:2}});
  app.purpose='长期保持';
  assert.deepEqual([...app.courseOrder(ids,rel,'demo')],['other','root','new','old']);
});
