import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createEditor } from '../tools/content-editor.mjs';
import { importanceSignature } from '../tools/importance-signature.mjs';

function fixture(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-editor-test-'));
  t.after(() => { assert.ok(path.dirname(base) === os.tmpdir()); fs.rmSync(base, { recursive:true, force:true }); });
  fs.mkdirSync(path.join(base, 'content', 'subjects'), { recursive:true }); fs.mkdirSync(path.join(base, 'content', 'banks'), { recursive:true });
  const put=(p,v)=>fs.writeFileSync(path.join(base,'content',p), JSON.stringify(v,null,2)+'\n');
  put('manifest.json',{schemaVersion:1,subjects:['demo','other'],banks:['demo']});
  put('subjects/demo.json',{id:'demo',name:'测试',CATS:{one:'第一章'},DATA:[{id:'aa01',cat:'one',title:'旧标题',front:'旧问题',back:'旧答案',extra:'保留'}],META:{aa01:[3,'检索']},REL:{}});
  put('subjects/other.json',{id:'other',name:'另一科',CATS:{},DATA:[],META:{},REL:{}});
  put('banks/demo.json',{id:'demo',questions:[]}); return base;
}
async function client(t, base, retries=4) {
  const {server,token}=createEditor(base); await new Promise(r=>server.listen(0,'127.0.0.1',r)); t.after(()=>new Promise(r=>server.close(r)));
  const url=`http://127.0.0.1:${server.address().port}`;
  // Windows can assign ephemeral ports denied by fetch. Keep that socket reserved until teardown.
  let health;
  try {
    health=await fetch(url+'/health',{headers:{origin:'http://127.0.0.1:8080'}});
  } catch(error) {
    if(error.cause?.message==='bad port' && retries>0) return client(t,base,retries-1);
    throw error;
  }
  assert.equal(health.status,200);assert.equal(health.headers.get('access-control-allow-origin'),'http://127.0.0.1:8080');const info=await health.json();assert.equal(info.service,'athena-content-editor');assert.equal(info.ready,true);assert.match(info.workspace,/^[a-f0-9]{16}$/);
  const official=await fetch(url+'/health',{headers:{origin:'https://jadelin628-max.github.io'}});assert.equal(official.status,200);assert.equal(official.headers.get('access-control-allow-origin'),'https://jadelin628-max.github.io');
  const preflight=await fetch(url+'/health',{method:'OPTIONS',headers:{origin:'https://jadelin628-max.github.io','access-control-request-private-network':'true'}});assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-private-network'),'true');
  assert.equal((await fetch(url+'/health',{headers:{origin:'https://example.com'}})).status,403);
  return async (p, body, authorized=true) => {const r=await fetch(url+p,{method:body?'POST':'GET',headers:{...(authorized?{'X-Editor-Token':token}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}); return {status:r.status,data:await r.json()};};
}
const card={id:'bb02',cat:'one',title:'新标题',front:'什么是测试？',back:'答案是 \\alpha。',ctype:'concept'};
test('内容编辑器支持增改删、备份及防止并发覆盖',async t=>{
  const base=fixture(t), api=await client(t,base); const get=()=>api('/api/subject?id=demo');
  assert.equal((await api('/api/subjects',null,false)).status,403);
  let {data:{revision}}=await get();
  let result=await api('/api/card',{subject:'demo',revision,operation:'add',card,meta:[4,'检索短语']}); assert.equal(result.status,200); assert.ok(fs.existsSync(path.join(base,result.data.backup)));
  const before=JSON.parse(fs.readFileSync(path.join(base,result.data.backup),'utf8')); assert.equal(before.DATA.length,1);
  assert.equal((await api('/api/card',{subject:'demo',revision,operation:'add',card,meta:[4,'检索']})).status,400);
  revision=(await get()).data.revision;
  assert.equal((await api('/api/card',{subject:'demo',revision,operation:'add',card,meta:[4,'检索']})).status,400);
  const existing={id:'aa01',cat:'one',title:'修改',front:'正面',back:'答案'};
  result=await api('/api/card',{subject:'demo',revision,operation:'edit',card:existing,meta:[5,'更新']}); assert.equal(result.status,200);
  const edited=(await get()).data; assert.equal(edited.data.DATA[0].extra,'保留'); assert.deepEqual(edited.data.META.aa01,[3,'更新']);
  result=await api('/api/card',{subject:'demo',revision:edited.revision,operation:'delete',card:{id:'bb02'}}); assert.equal(result.status,200);
  assert.equal((await get()).data.data.DATA.length,1);
});

test('编辑器只读取计算的重要度，修改卡片保留旧备用星级并标记待重算', async t=>{
  const base=fixture(t), api=await client(t,base);
  const noResult=await api('/api/importance?id=demo');assert.deepEqual(noResult.data,{stars:{},stale:true});
  fs.mkdirSync(path.join(base,'data'),{recursive:true});
  const file=path.join(base,'data','importance.js');
  const subject=JSON.parse(fs.readFileSync(path.join(base,'content/subjects/demo.json'),'utf8'));
  const bank=JSON.parse(fs.readFileSync(path.join(base,'content/banks/demo.json'),'utf8'));
  fs.writeFileSync(file,'/* generated */\nwindow.IMPORTANCE = '+JSON.stringify({subjects:{demo:{inputHash:importanceSignature(subject,bank,null),cards:{aa01:{k:5}}}}})+';\n');
  const computed=await api('/api/importance?id=demo');assert.deepEqual(computed.data,{stars:{aa01:5},stale:false});
  const rev=(await api('/api/subject?id=demo')).data.revision;
  const result=await api('/api/card',{subject:'demo',revision:rev,operation:'edit',card:{id:'aa01',cat:'one',title:'修改',front:'正面',back:'答案'},phrase:'新短语'});
  assert.equal(result.status,200);assert.deepEqual((await api('/api/subject?id=demo')).data.data.META.aa01,[3,'新短语']);
  const old=await api('/api/importance?id=demo');assert.equal(old.data.stale,true);
});

test('统计科的重要度签名包含数三题库跨科引用', async t=>{
  const base=fixture(t), api=await client(t,base);
  const dir=path.join(base,'content');
  fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({schemaVersion:1,subjects:['stats','math3'],banks:['math3']}));
  const s={id:'stats',DATA:[{id:'s1'}]},m={id:'math3',DATA:[]},bank={id:'math3',questions:[{tags:['stats:s1']}]};
  fs.writeFileSync(path.join(dir,'subjects/stats.json'),JSON.stringify(s));
  fs.writeFileSync(path.join(dir,'subjects/math3.json'),JSON.stringify(m));
  fs.writeFileSync(path.join(dir,'banks/math3.json'),JSON.stringify(bank));
  fs.mkdirSync(path.join(base,'data'),{recursive:true});
  fs.writeFileSync(path.join(base,'data/importance.js'),'window.IMPORTANCE = '+JSON.stringify({subjects:{stats:{inputHash:importanceSignature(s,{questions:[]},bank),cards:{s1:{k:4}}}}})+';\n');
  assert.equal((await api('/api/importance?id=stats')).data.stale,false);
  bank.questions.push({tags:['stats:s1']});fs.writeFileSync(path.join(dir,'banks/math3.json'),JSON.stringify(bank));
  assert.equal((await api('/api/importance?id=stats')).data.stale,true);
});
test('删除被关系、同科题库或跨科题库引用的卡片时拒绝保存', async t=>{
  const base=fixture(t), api=await client(t,base), file=path.join(base,'content','subjects','demo.json');
  async function blocked() {const revision=(await api('/api/subject?id=demo')).data.revision;const before=fs.readFileSync(file,'utf8');const result=await api('/api/card',{subject:'demo',revision,operation:'delete',card:{id:'aa01'}});assert.equal(result.status,400);assert.match(result.data.error,/仍有关联/);assert.equal(fs.readFileSync(file,'utf8'),before)}
  let data=JSON.parse(fs.readFileSync(file,'utf8')); data.REL.aa01=[{to:'aa01',tag:'同类'}];fs.writeFileSync(file,JSON.stringify(data)); await blocked();
  data.REL={};fs.writeFileSync(file,JSON.stringify(data)); const bank=path.join(base,'content','banks','demo.json');fs.writeFileSync(bank,JSON.stringify({id:'demo',questions:[{tags:['aa01']}]}));await blocked();
  fs.writeFileSync(bank,JSON.stringify({id:'demo',questions:[{tags:['demo:aa01']}]}));await blocked();
});

test('题库增改删保留来源与未展示字段，并检查标签、并发及题目引用', async t=>{
  const base=fixture(t),api=await client(t,base),file=path.join(base,'content','banks','demo.json');
  const original={id:'demo-2020-1',year:2020,no:'1',type:'t',star:3,school:'测试试卷 2020 年',tags:['aa01'],stem:'题干',answer:'答案',src:{file:'真实试卷.pdf',page:3,no:'1',note:'原说明',extra:'保留'},extra:'保留'};
  fs.writeFileSync(file,JSON.stringify({id:'demo',name:'测试',subjectId:'demo',types:[{key:'t',name:'题型'}],questions:[original]}));
  const get=async()=>(await api('/api/bank?id=demo')).data;
  let rev=(await get()).revision;
  const invalid={...original,id:'new-2021-1',year:2021,school:'测试试卷 2021 年',tags:['不存在']};
  assert.match((await api('/api/question',{subject:'demo',revision:rev,operation:'add',question:invalid})).data.error,/标签不存在/);
  const valid={...invalid,tags:['aa01'],options:['A','B','C','D']};let result=await api('/api/question',{subject:'demo',revision:rev,operation:'add',question:valid});assert.equal(result.status,200);assert.ok(fs.existsSync(path.join(base,result.data.backup)));
  assert.equal((await api('/api/question',{subject:'demo',revision:rev,operation:'edit',question:original})).status,400);
  rev=(await get()).revision;const changed={...original,stem:'已更新',src:{file:'真实试卷.pdf',no:'1'}};delete changed.extra;
  assert.equal((await api('/api/question',{subject:'demo',revision:rev,operation:'edit',question:changed})).status,200);
  let data=(await get()).data,q=data.questions[0];assert.equal(q.extra,'保留');assert.equal(q.src.extra,'保留');assert.equal(q.src.page,undefined);assert.equal(q.src.note,undefined);
  data.questions[0].subOf='new-2021-1';fs.writeFileSync(file,JSON.stringify(data));rev=(await get()).revision;
  assert.match((await api('/api/question',{subject:'demo',revision:rev,operation:'delete',question:{id:'new-2021-1'}})).data.error,/仍有引用/);
  delete data.questions[0].subOf;fs.writeFileSync(file,JSON.stringify(data));rev=(await get()).revision;
  assert.equal((await api('/api/question',{subject:'demo',revision:rev,operation:'delete',question:{id:'new-2021-1'}})).status,200);
});

test('应用入口只允许本机顶层导航，其他请求仍须凭证', async t=>{
  const base=fixture(t), {server,token}=createEditor(base);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
  const url=`http://127.0.0.1:${server.address().port}`;
  const denied=await fetch(url+'/open',{redirect:'manual'});assert.equal(denied.status,403);
  const spoofed=await fetch(url+'/open',{redirect:'manual',headers:{host:'example.com','sec-fetch-mode':'navigate','sec-fetch-dest':'document'}});assert.equal(spoofed.status,403);
  // fetch fixes Sec-Fetch-Mode to cors; direct HTTP reproduces an actual browser navigation.
  const http=await import('node:http');const r=await new Promise((resolve,reject)=>{http.get(url+'/open',{headers:{'sec-fetch-mode':'navigate','sec-fetch-dest':'document'}},resolve).on('error',reject)});
  assert.equal(r.statusCode,302);assert.equal(r.headers.location,'/#'+token);r.resume();
  const themed=await new Promise((resolve,reject)=>{http.get(url+'/open?theme=dark',{headers:{'sec-fetch-mode':'navigate','sec-fetch-dest':'document'}},resolve).on('error',reject)});
  assert.equal(themed.statusCode,302);assert.equal(themed.headers.location,'/?theme=dark#'+token);themed.resume();

  assert.equal((await fetch(url+'/api/subjects')).status,403);
});

test('编辑器样式和字体可本机加载，其他路径不能借此读取文件', async t=>{
  const base=fixture(t), {server}=createEditor(base);await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
  const url=`http://127.0.0.1:${server.address().port}`;
  const css=await fetch(url+'/editor-theme.css');assert.equal(css.status,200);assert.match(css.headers.get('content-type'),/text\/css/);assert.match(await css.text(),/--|#3565c8/i);
  const font=await fetch(url+'/fonts/inter-latin.woff2');assert.equal(font.status,200);assert.match(font.headers.get('content-type'),/font\/woff2/);
  assert.equal((await fetch(url+'/fonts/not-a-file.woff2')).status,403);
});
