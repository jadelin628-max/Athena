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
