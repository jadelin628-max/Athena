import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('快速往返切科时，较早的异步加载不能覆盖最后一次选择', async () => {
  const source=fs.readFileSync(new URL('../src/store.mjs',import.meta.url),'utf8');
  const start=source.indexOf('  let dbLoadRevision = 0;');
  const end=source.indexOf('  // 把静态卡片',start);
  assert.ok(start>=0 && end>start);
  const pending=[];
  const state={
    currentSubjectId:'a',
    localStorage:{getItem:()=>null},
    dbKey(){return state.currentSubjectId+'_formula_srs_v1';},
    idbGet(key){return new Promise(resolve=>pending.push({key,resolve}));},
    normalizeDB(value){state.loaded.push({subject:state.currentSubjectId,value});},
    loaded:[]
  };
  vm.createContext(state);
  vm.runInContext(source.slice(start,end)+'\nthis.loadDBAsync=loadDBAsync;',state);
  const first=state.loadDBAsync();
  state.currentSubjectId='b'; const second=state.loadDBAsync();
  state.currentSubjectId='a'; const third=state.loadDBAsync();
  pending[2].resolve({version:'latest-a'});
  assert.equal(await third,true);
  pending[1].resolve({version:'stale-b'});
  pending[0].resolve({version:'stale-a'});
  assert.equal(await second,false);
  assert.equal(await first,false);
  assert.deepEqual(state.loaded,[{subject:'a',value:{version:'latest-a'}}]);
});

test('归档和隐藏卡保留原有评分，恢复后仍可使用；真正孤儿才会清理', () => {
  const source = fs.readFileSync(new URL('../src/store.mjs', import.meta.url), 'utf8');
  const start = source.indexOf('  function subjectActiveCardIds(');
  const end = source.indexOf('  // 卡片只有', start);
  assert.ok(start >= 0 && end > start);
  const subject = { DATA: [{ id: 'current' }, { id: 'old', archived: true }, { id: 'hidden' }] };
  const state = { subjectList: () => ({ sample: subject }) };
  vm.createContext(state);
  vm.runInContext(source.slice(start, end) + '\nthis.active = subjectActiveCardIds; this.retain = retainKnownCardRecords;', state);
  const db = {
    cards: { current: { reps: 2 }, old: { reps: 9, due: 42 }, hidden: { reps: 4 }, custom: { reps: 1 }, orphan: { reps: 8 } },
    cardOverrides: { hidden: { hidden: true } },
    custom: { custom: { id: 'custom', title: '自建', front: '问题', back: '答案' } },
    log: { newIntro: { ids: ['current', 'old', 'hidden', 'custom', 'orphan'] } }
  };
  const active = state.active('sample', db);
  assert.equal(active.current, true);
  assert.equal(active.custom, true);
  assert.equal(active.old, undefined);
  assert.equal(active.hidden, undefined);
  state.retain(db, subject.DATA, [{ id: 'current' }, { id: 'custom' }]);
  assert.deepEqual({ ...db.cards.old }, { reps: 9, due: 42 });
  assert.equal(db.cards.hidden.reps, 4);
  assert.equal(db.cards.orphan, undefined);
  assert.deepEqual(Array.from(db.log.newIntro.ids), ['current', 'custom']);
  subject.DATA[1].archived = false;
  delete db.cardOverrides.hidden;
  assert.equal(state.active('sample', db).old, true);
  assert.equal(state.active('sample', db).hidden, true);
  assert.equal(db.cards.old.reps, 9);
});

test('首页与学科待复习统计排除归档卡，保留仍可学习的卡', () => {
  const store = fs.readFileSync(new URL('../src/store.mjs', import.meta.url), 'utf8');
  const home = fs.readFileSync(new URL('../src/home.mjs', import.meta.url), 'utf8');
  const actions = fs.readFileSync(new URL('../src/actions.mjs', import.meta.url), 'utf8');
  const activeStart = store.indexOf('  function subjectActiveCardIds(');
  const activeEnd = store.indexOf('  // 卡片只有', activeStart);
  const homeStart = home.indexOf('  function homeSubjectRows()');
  const homeEnd = home.indexOf('  // 连续学习天数', homeStart);
  const dueStart = actions.indexOf('  function subjectDueCount(');
  const dueEnd = actions.indexOf('  // 刷新学科下拉', dueStart);
  assert.ok(activeStart >= 0 && activeEnd > activeStart && homeStart >= 0 && homeEnd > homeStart && dueStart >= 0 && dueEnd > dueStart);
  const db = { cards: { current: { state: 'review', reps: 1, due: 1 }, old: { state: 'review', reps: 4, due: 1 } }, log: {} };
  const subject = { name: '测试', short: '测试', DATA: [{ id: 'current' }, { id: 'old', archived: true }] };
  const state = {
    subjectList: () => ({ sample: subject }), localStorage: { getItem: () => JSON.stringify(db) },
    currentSubjectId: 'sample', todayStr: () => '2026-01-01', planSubjectDB: () => db, subjectIndicators: ids => { assert.deepEqual([...ids], ['current']); return {memory:50}; }
  };
  vm.createContext(state);
  const queues = fs.readFileSync(new URL('../src/queues.mjs', import.meta.url), 'utf8');
  vm.runInContext(queues.slice(0,queues.indexOf('export {')) + store.slice(activeStart, activeEnd) + home.slice(homeStart, homeEnd) + actions.slice(dueStart, dueEnd) +
    '\nthis.rows = homeSubjectRows; this.due = subjectDueCount;', state);
  assert.equal(state.rows()[0].due, 1);
  assert.equal(state.rows()[0].mastery, 50);
  assert.equal(state.due('sample', 100), 1);
});

test('恢复会话遵守当天剩余新卡额度，只有同日同额度的显式加练可以超出',()=>{
  const code=fs.readFileSync(new URL('../src/learn.mjs',import.meta.url),'utf8').split('  // 旧版本')[0];
  const cards={a:{state:'new'},b:{state:'new'},c:{state:'review'},d:{state:'learning'}};
  function restore(cap,session,n=0){
    const ctx={sessionKey:()=>'session',todayStr:()=>'today',prefGet:()=>cap,
      DATA:Object.keys(cards).map(id=>({id})),DB:{cards,log:{counts:{today:{n}}}},
      localStorage:{getItem:()=>JSON.stringify({deck:['a','b','c','d'],...session})}};
    return vm.runInNewContext(code+'\nloadSession()',ctx);
  }
  assert.equal(restore(2,{}),true);
  assert.equal(restore(2,{},1),false);
  assert.equal(restore(0,{deck:['c','d']}),true);
  const extra={day:'today',extraBatch:true,cap:1};
  assert.equal(restore(1,extra,1),true);
  assert.equal(restore(1,{...extra,day:'yesterday'}),false);
  assert.equal(restore(3,extra),false);
  assert.equal(restore(0,{...extra,cap:0}),false);
});
