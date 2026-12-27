import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const root='https://example.org/Athena/';
function intercept(){
  const events={};
  let key;
  const self={registration:{scope:root},addEventListener:(type,fn)=>events[type]=fn};
  const caches={open:async()=>({match:async k=>{key=k;return 'cached';}})};
  vm.runInNewContext(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),{self,caches,URL});
  return async (url,headers={})=>{
    let response;
    events.fetch({request:new Request(url,{headers}),respondWith:p=>response=p});
    return (await response)==='cached'?key:null;
  };
}

test('只缓存当前部署清单，拒绝接管私有同步、编辑器、分段请求和其他站点',async()=>{
  const run=intercept();
  assert.equal(await run(root+'?mode=test'),root+'index.html');
  assert.equal(await run(root+'app.js?v=182'),root+'app.js');
  for(const url of ['https://api.github.com/repos/test/demo/contents/data.json',root+'editor/api','https://example.org/Else/app.js','https://example.org/katex.js']){
    assert.equal(await run(url),null);
  }
  assert.equal(await run(root+'app.js',{Authorization:'Bearer test'}),null);
  assert.equal(await run(root+'app.js',{Range:'bytes=0-8'}),null);
});
