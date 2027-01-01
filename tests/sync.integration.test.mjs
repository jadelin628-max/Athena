import test from 'node:test';
import assert from 'node:assert/strict';
import { mergePlanPayloads, planPayload, runSync, forceUploadAll, forceDownloadAll, b64encodeUtf8, syncDecodeContent } from '../src/sync.mjs';

function makeDb(cards, updatedAt = 100) {
  return {schemaVersion:1, updatedAt, cards, wrongs:{}, settings:{}, log:{}};
}
function fixture() {
  const values = new Map();
  const files = new Map();
  let seq = 1;
  const ctl = { archiveFailure: false, dataFailure: false, conflictOnce: false, onArchive: null, largeFile: null };
  globalThis.localStorage = {
    getItem:k => values.has(k) ? values.get(k) : null,
    setItem:(k,v) => values.set(k,String(v)),
    removeItem:k => values.delete(k)
  };
  values.set('athena_sync', JSON.stringify({repo:'mock/private',token:'fake-token'}));
  globalThis.subjectList = () => ({math3:{id:'math3'}});
  globalThis.currentSubjectId = 'math3';
  globalThis.DB = makeDb({local:{state:'review',lastR:10}}, 100);
  globalThis.dbReadyForCurrent = () => true;
  globalThis.flushSave = () => {};
  globalThis.warnStorageFailure = () => {};
  globalThis.idbSet = () => Promise.resolve();
  globalThis.loadDBAsync = async () => { globalThis.DB = JSON.parse(values.get('math3_formula_srs_v1')); };
  globalThis.buildSession = () => {};
  globalThis.renderApp = () => {};
  function seed(path, value) {
    files.set(path, {sha:'sha'+seq++, content:b64encodeUtf8(JSON.stringify(value))});
  }
  function json(status, obj) {
    return new Response(JSON.stringify(obj), {status, headers:{'Content-Type':'application/json'}});
  }
  globalThis.fetch = async (url, init = {}) => {
    const pathname = new URL(url).pathname;
    if (pathname.includes('/git/blobs/')) {
      assert.equal(init.headers.Accept,'application/vnd.github.raw+json');
      const sha = pathname.split('/git/blobs/')[1];
      const item = [...files.values()].find(f => f.sha === sha);
      if (!item) return new Response('missing',{status:404});
      return new Response(Uint8Array.from(atob(item.content), c => c.charCodeAt(0)),{status:200});
    }
    const path = pathname.split('/contents/')[1];
    const method = init.method || 'GET';
    if (method === 'GET' && path.endsWith('/')) {
      const rows = [...files].filter(([p]) => p.startsWith(path) && !p.slice(path.length).includes('/'))
        .map(([p,v]) => ({name:p.slice(path.length),sha:v.sha}));
      return rows.length ? json(200, rows) : json(404,{message:'Not Found'});
    }
    if (method === 'GET') {
      const f = files.get(path);
      if (f && path === ctl.largeFile) return json(200,{encoding:'none',content:'',sha:f.sha});
      return f ? json(200,{encoding:'base64',content:f.content,sha:f.sha}) : json(404,{message:'Not Found'});
    }
    if (method === 'PUT') {
      const body = JSON.parse(init.body);
      if (path.includes('/archive/')) {
        assert.equal(body.sha, undefined, 'new archive path must not use the source sha');
        if (ctl.onArchive) { const cb=ctl.onArchive; ctl.onArchive=null; cb(path); }
        if (ctl.archiveFailure) return json(403,{message:'archive denied'});
      } else if (ctl.dataFailure) return json(404,{message:'write not allowed'});
      if (ctl.conflictOnce && path.endsWith('/math3.json') && !path.includes('/archive/')) {
        ctl.conflictOnce=false;
        seed(path, makeDb({remoteNew:{state:'review',lastR:30}}, 400));
        return json(409,{message:'sha does not match'});
      }
      const old = files.get(path);
      if ((old && body.sha !== old.sha) || (!old && body.sha)) return json(409,{message:'sha does not match'});
      const next={sha:'sha'+seq++,content:body.content};
      files.set(path,next);
      return json(200,{content:{sha:next.sha}});
    }
    if (method === 'DELETE') { files.delete(path); return json(200,{}); }
    return json(500,{message:'unexpected method'});
  };
  return {
    values, files, ctl, seed,
    async read(path) { return syncDecodeContent(files.get(path).content); },
    archives(sid) { return [...files.keys()].filter(p=>p.startsWith('athena-sync/archive/'+sid+'/')); }
  };
}
const DATA='athena-sync/data/math3.json';
const ACT='athena-sync/data/_act.json';

test('完全上传和下载：单向覆盖前先保存被覆盖侧，包含行动模块', async () => {
  const f=fixture();
  f.seed(DATA,makeDb({remote:{state:'review',lastR:9}},90));
  f.seed(ACT,{updatedAt:80,act:{woops:[{id:'old'}],habits:[]},focus:{chains:[]},habitGroups:[]});
  f.values.set('athena_act_v1',JSON.stringify({woops:[{id:'local'}],habits:[]}));
  let result=await forceUploadAll();
  assert.deepEqual(result.failed, []);
  assert.ok(result.ok.includes('math3') && result.ok.includes('_act'));
  assert.deepEqual(Object.keys((await f.read(DATA)).cards),['local']);
  assert.deepEqual(Object.keys((await f.read(f.archives('math3')[0])).cards),['remote']);
  assert.equal((await f.read(f.archives('_act')[0])).act.woops[0].id,'old');

  f.seed(DATA,makeDb({cloud:{state:'review',lastR:50}},500));
  f.seed(ACT,{updatedAt:500,act:{woops:[{id:'cloud'}],habits:[]},focus:{chains:[]},habitGroups:[]});
  result=await forceDownloadAll();
  assert.deepEqual(result.failed, []);
  assert.ok(result.ok.includes('math3') && result.ok.includes('_act'));
  assert.deepEqual(Object.keys(globalThis.DB.cards),['cloud']);
  assert.equal(JSON.parse(f.values.get('athena_act_v1')).woops[0].id,'cloud');
  const archives=await Promise.all(f.archives('math3').map(p=>f.read(p)));
  assert.ok(archives.some(d=>d.cards.local), '下载前保留本机版本');
});

test('归档失败时禁止单向覆盖；写入 404 视作失败', async () => {
  const f=fixture();
  f.seed(DATA,makeDb({remote:{state:'review',lastR:9}},90));
  f.ctl.archiveFailure=true;
  const first=await forceUploadAll();
  assert.ok(first.failed.some(s=>s.includes('math3')));
  assert.ok((await f.read(DATA)).cards.remote);
  const second=await forceDownloadAll();
  assert.ok(second.failed.some(s=>s.includes('math3')));
  assert.ok(globalThis.DB.cards.local);
  f.ctl.archiveFailure=false;
  f.ctl.dataFailure=true;
  const third=await forceUploadAll();
  assert.ok(third.failed.some(s=>s.includes('404')));
  assert.ok((await f.read(DATA)).cards.remote);
});

test('双向同步：远端时间更新时仍上传本机独有卡片，并保留双方专注归档', async () => {
  const f=fixture();
  f.seed(DATA,makeDb({remote:{state:'review',lastR:20}}, 200));
  f.values.set('athena_focus_v1',JSON.stringify({chains:[],precedents:[],archive:[{id:'local-arc',clearedAt:5}]}));
  f.seed(ACT,{updatedAt:200,act:{woops:[],habits:[]},habitGroups:[],focus:{chains:[],precedents:[],archive:[{id:'remote-arc',clearedAt:9}]}});
  const result=await runSync();
  assert.deepEqual(result.failed, []);
  assert.ok(result.both.includes('math3'));
  assert.deepEqual(Object.keys(globalThis.DB.cards).sort(),['local','remote']);
  assert.deepEqual(Object.keys((await f.read(DATA)).cards).sort(),['local','remote']);
  assert.deepEqual((await f.read(ACT)).focus.archive.map(x=>x.id).sort(),['local-arc','remote-arc']);
});

test('下载过程中用户继续修改，停止覆盖并保留新的本机数据', async () => {
  const f=fixture();
  f.seed(DATA,makeDb({remote:{state:'review',lastR:20}},200));
  f.ctl.onArchive=() => { globalThis.DB.cards.newDuringDownload={state:'new'}; globalThis.DB.updatedAt=101; };
  const result=await forceDownloadAll();
  assert.ok(result.failed.some(s=>s.includes('下载期间本机数据发生变化')));
  assert.ok(globalThis.DB.cards.local && globalThis.DB.cards.newDuringDownload);
});

test('云端 SHA 冲突后重新读取并合并，不覆盖并发的新云端卡片', async () => {
  const f=fixture();
  f.seed(DATA,makeDb({remote:{state:'review',lastR:20}},200));
  f.ctl.conflictOnce=true;
  const result=await runSync();
  assert.deepEqual(result.failed, []);
  const remote=await f.read(DATA);
  assert.ok(remote.cards.local);
  assert.ok(remote.cards.remoteNew);
});

test('远端 SHA 变化但时间较旧时，归档后仍合并并保留双方内容', async () => {
  const f=fixture();
  f.seed(DATA,makeDb({remote:{state:'review',lastR:20}},200));
  assert.deepEqual((await runSync()).failed, []);
  const before=f.archives('math3').length;
  f.seed(DATA,makeDb({lateOlderClock:{state:'review',lastR:15}},50));
  const result=await runSync();
  assert.deepEqual(result.failed, []);
  const remote=await f.read(DATA);
  assert.ok(remote.cards.local && remote.cards.remote && remote.cards.lateOlderClock);
  assert.ok(f.archives('math3').length>before,'SHA 变化即使时钟较旧也视为未见过的分歧');
});


test('当前科目同步期间计时持续变化时保留时长和云端内容', async () => {
  const f=fixture();
  globalThis.DB.log.studyTime={'2026-12-18':100};
  f.seed(DATA, makeDb({remote:{state:'review',lastR:20}},200));
  f.ctl.onArchive=() => { globalThis.DB.log.studyTime['2026-12-18'] += 15000; };
  const progress=[];
  const result=await runSync(state => { if (state) progress.push({...state}); });
  assert.deepEqual(result.failed, []);
  assert.ok(globalThis.DB.cards.local && globalThis.DB.cards.remote);
  assert.equal(globalThis.DB.log.studyTime['2026-12-18'],15100);
  assert.ok(progress.some(x => x.total && x.done === x.total), '同步完成应报告可核对的进度');
});

test('完全下载期间仅计时变化不阻断，新增时长不会丢失', async () => {
  const f=fixture();
  globalThis.DB.log.studyTime={'2026-12-18':100};
  const cloud=makeDb({remote:{state:'review',lastR:20}},200);
  cloud.log.studyTime={'2026-12-18':300};
  f.seed(DATA,cloud);
  f.ctl.onArchive=() => { globalThis.DB.log.studyTime['2026-12-18'] += 15000; };
  const result=await forceDownloadAll();
  assert.deepEqual(result.failed, []);
  assert.equal(globalThis.DB.log.studyTime['2026-12-18'],15300);
  assert.ok(globalThis.DB.cards.remote);
});

test('多个科目完全上传时，云端写操作逐个执行', async () => {
  const f=fixture();
  globalThis.subjectList=()=>({math3:{},stats:{},econ:{}});
  f.values.set('stats_formula_srs_v1',JSON.stringify(makeDb({s:{lastR:1}},100)));
  f.values.set('econ_formula_srs_v1',JSON.stringify(makeDb({e:{lastR:1}},100)));
  const fetch0=globalThis.fetch;
  let active=0,peak=0;
  globalThis.fetch=async (url,init={}) => {
    if (!['PUT','DELETE'].includes(init.method)) return fetch0(url,init);
    active++; peak=Math.max(peak,active);
    try { await new Promise(r=>setTimeout(r,3)); return await fetch0(url,init); }
    finally { active--; }
  };
  const result=await forceUploadAll();
  assert.deepEqual(result.failed, []);
  assert.equal(peak,1);
});

test('云端大文件不内联内容时按 blob 版本读取并合并', async () => {
  const f=fixture();
  f.seed(DATA, makeDb({remote:{state:'review',lastR:20}},200));
  f.ctl.largeFile=DATA;
  const result=await runSync();
  assert.deepEqual(result.failed, []);
  assert.ok(globalThis.DB.cards.local && globalThis.DB.cards.remote);
  assert.ok((await f.read(DATA)).cards.remote);
});

test('目录读取禁用缓存，鉴权或网络失败时不向每门课重发请求',async()=>{
  for(const status of [401,403,429,500,503,0]){
    fixture();
    let hits=0;
    globalThis.fetch=async(url,init)=>{
      hits++;
      assert.equal(init.cache,'no-store');
      assert.ok(init.signal instanceof AbortSignal);
      if(!status) throw new TypeError('network');
      return new Response('{}',{status});
    };
    const progress=[];
    await assert.rejects(runSync(x=>progress.push(x)),status ? new RegExp('HTTP '+status) : /检查网络/);
    assert.equal(hits,1);
    assert.equal(progress.at(-1),null);
  }
});

test('响应体挂起后中止，释放同步锁并允许下一次手动同步',async()=>{
  fixture();
  const original=globalThis.fetch;
  const realTimer=globalThis.setTimeout;
  try {
    globalThis.setTimeout=(fn,ms,...args)=>realTimer(fn,ms===30000?5:ms,...args);
    globalThis.fetch=async(url,init)=>({ok:true,status:200,json:()=>new Promise((resolve,reject)=>{
      init.signal.addEventListener('abort',()=>reject(init.signal.reason),{once:true});
    })});
    await assert.rejects(runSync(),/同步请求超时/);
  } finally { globalThis.setTimeout=realTimer;globalThis.fetch=original; }
  assert.deepEqual((await runSync()).failed,[]);
});

test('索引命中仍恢复丢失或回退的本地分科库，恢复后不重复拉取',async()=>{
  for(const restored of [null,makeDb({offline:{lastR:12}},40)]) {
    const f=fixture();
    const key='corp_formula_srs_v1', path='athena-sync/data/corp.json';
    globalThis.subjectList=()=>({math3:{},corp:{}});
    f.seed(path,makeDb({cloud:{lastR:18}},200));
    assert.deepEqual((await runSync()).failed,[]);
    assert.ok(JSON.parse(f.values.get(key)).cards.cloud);
    if(restored) f.values.set(key,JSON.stringify(restored));
    else f.values.delete(key);
    const fetch=globalThis.fetch;
    let gets=0;
    globalThis.fetch=(url,init)=>{
      if(url.endsWith(path)&&init.method==='GET') gets++;
      return fetch(url,init);
    };
    assert.deepEqual((await runSync()).failed,[]);
    assert.equal(gets,1);
    assert.ok(JSON.parse(f.values.get(key)).cards.cloud);
    if(restored) assert.ok((await f.read(path)).cards.offline);
    assert.deepEqual((await runSync()).failed,[]);
    assert.equal(gets,1);
  }
});

test('两端断网各自评分再交替同步，重复合并不复活撤回记录',async()=>{
  const f=fixture();
  const a=new Map(f.values), b=new Map(f.values);
  const rating=(cid,t)=>({k:'k',cid,t,r:3,st:0});
  function device(cid,t){
    const db=makeDb({[cid]:{state:'review',lastR:t}},t);
    db.log.revlogs=[rating(cid,t)];
    return db;
  }
  async function sync(store,db){
    f.values.clear();
    for(const [k,v] of store) f.values.set(k,v);
    globalThis.DB=structuredClone(db);
    assert.deepEqual((await runSync()).failed,[]);
    for(const [k,v] of f.values) store.set(k,v);
    return structuredClone(globalThis.DB);
  }
  let x=await sync(a,device('A',100));
  let y=await sync(b,device('B',200));
  x=await sync(a,x);
  assert.deepEqual(x.log.revlogs.map(r=>r.cid),['A','B']);
  y.log.revlogUndos={'200|B|3':300};
  y.log.revlogs=y.log.revlogs.filter(r=>r.cid!=='B');
  y.cards.B={state:'new',lastR:0,stateUpdatedAt:300};
  y.updatedAt=300;
  y=await sync(b,y);
  x=await sync(a,x);
  y=await sync(b,y);
  for(const db of [x,y,await f.read(DATA)]){
    assert.deepEqual(db.log.revlogs.map(r=>r.cid),['A']);
    assert.equal(db.cards.B.state,'new');
    assert.equal(db.cards.A.lastR,100);
  }
});

const PLANS='athena-sync/data/_plans.json', LOCAL_PLANS='athena_plans_v1';
const plan=(id='p',extra={})=>({id,name:'复试',purpose:'考试备考',date:'2030-01-01',mode:'考试分值',
  fresh:500,review:null,minutes:60,rotate:false,subjects:[{sid:'math3',weight:150}],...extra});
const book=(items,deleted=[])=>({selected:items[0]?.id||'',items,deleted});
const cloudBook=(items,deleted)=>planPayload(book(items,deleted));
const readBook=f=>JSON.parse(f.values.get(LOCAL_PLANS));

test('学习计划跨设备合并不同字段和新增计划，保留本机选择，不传计数或会话，重复同步不重写',async()=>{
  const f=fixture();
  const mine=plan('p',{minutes:120,versions:{minutes:1},log:{daily:{d:24}},cards:{a:{stab:100}}});
  const theirs=plan('p',{review:55,versions:{review:1}});
  f.values.set(LOCAL_PLANS,JSON.stringify(book([plan('z'),mine])));
  f.seed(PLANS,cloudBook([plan('a'),theirs]));
  DB.log={revlogs:[{cid:'a',k:'k',st:0,t:100,r:3}],counts:{d:{n:1}},studyTime:{d:61500}};
  DB.cards.local.notes='保留原笔记';
  const before=structuredClone(DB);
  let reloads=0;
  globalThis.buildSession=()=>{reloads++;};
  const r=await runSync();
  assert.deepEqual(r.failed,[]);
  assert.ok(r.both.includes('_plans'));
  const merged=await f.read(PLANS);
  assert.deepEqual(merged.items.map(p=>p.id),['a','p','z']);
  assert.equal(merged.items[1].review,55);
  assert.equal(merged.items[1].minutes,120);
  assert.equal(readBook(f).selected,'z');
  assert.ok(!/selected|session|daily|log|cards|studyTime|counts/.test(JSON.stringify(merged)));
  const sha=f.files.get(PLANS).sha, archives=f.archives('_plans').length;
  assert.ok(archives>0);
  assert.ok((await runSync()).skipped.includes('_plans'));
  assert.equal(f.files.get(PLANS).sha,sha);
  assert.equal(f.archives('_plans').length,archives);
  assert.equal(reloads,0);
  assert.deepEqual(DB,before);
  assert.deepEqual((await f.read(DATA)).log.revlogs,before.log.revlogs);
});

test('旧设备没有计划文件时正常上传，空设备可拉取，删除后断网编辑和旧备份不能复活',async()=>{
  const f=fixture(), old=JSON.stringify({selected:'legacy',items:[plan('legacy')]});
  f.values.set(LOCAL_PLANS,old);
  assert.ok((await runSync()).cloud.includes('_plans'));
  f.values.delete(LOCAL_PLANS);
  assert.ok((await runSync()).local.includes('_plans'));
  assert.equal(readBook(f).selected,'legacy');
  f.values.set(LOCAL_PLANS,JSON.stringify(book([],['legacy'])));
  assert.ok((await runSync()).cloud.includes('_plans'));
  for (const stale of [JSON.stringify(book([plan('legacy',{minutes:100,versions:{minutes:20}})])),old]) {
    f.values.set(LOCAL_PLANS,stale);
    const res=await runSync();
    assert.deepEqual(res.failed,[]);
    assert.deepEqual(readBook(f),book([],['legacy']));
    assert.deepEqual(await f.read(PLANS),cloudBook([],['legacy']));
  }
  assert.ok(f.archives('_plans').length>=3);
});

test('同版本冲突收敛，分值和科目作为整体，旧计划不把两份配置拼在一起',()=>{
  const a=cloudBook([plan('p',{fresh:30,mode:'等权',subjects:[{sid:'math3',weight:1}],versions:{fresh:1,mode:2}})]);
  const b=cloudBook([plan('p',{fresh:60,versions:{fresh:1,mode:1}})]);
  const merged=mergePlanPayloads(a,b);
  assert.deepEqual(merged,mergePlanPayloads(b,a));
  assert.deepEqual(merged,mergePlanPayloads(merged,b));
  assert.equal(merged.items[0].mode,'等权');
  assert.equal(merged.items[0].subjects[0].weight,1);
  const x=cloudBook([plan('legacy',{minutes:90,fresh:12})]);
  const y=cloudBook([plan('legacy',{minutes:30,fresh:80})]);
  const z=mergePlanPayloads(x,y);
  assert.deepEqual(z,mergePlanPayloads(y,x));
  assert.ok([JSON.stringify(x),JSON.stringify(y)].includes(JSON.stringify(z)));
});

test('学习计划遇到云端 SHA 冲突后重新读取合并，传输期间本地新编辑不丢',async()=>{
  const f=fixture();
  f.values.set(LOCAL_PLANS,JSON.stringify(book([plan('a')])));
  const send=globalThis.fetch;
  let writes=0;
  globalThis.fetch=async(url,init)=>{
    if (url.endsWith(PLANS) && init.method==='PUT') {
      writes++;
      if (writes===1) f.seed(PLANS,cloudBook([plan('b')]));
      if (writes===2) f.values.set(LOCAL_PLANS,JSON.stringify(book([plan('a'),plan('c')])));
    }
    return send(url,init);
  };
  const r=await runSync();
  assert.deepEqual(r.failed,[]);
  assert.equal(writes,3);
  assert.deepEqual((await f.read(PLANS)).items.map(p=>p.id),['a','b','c']);
  assert.deepEqual(planPayload(readBook(f)),await f.read(PLANS));
});

test('云端计划格式异常、标记不合法或归档失败均保留两端，学科同步独立完成',async()=>{
  for (const bad of [{version:2,items:[],deleted:[]}, {version:1,items:[plan()],deleted:['p']},
    {version:1,items:[plan('p',{versions:{fresh:-1}})],deleted:[]},cloudBook([plan('p',{fresh:40,versions:{fresh:1}})])]) {
    const f=fixture();
    const raw=JSON.stringify(book([plan()]));
    f.values.set(LOCAL_PLANS,raw);
    f.seed(PLANS,bad);
    const fetch=globalThis.fetch;
    globalThis.fetch=(url,init)=>url.includes('/archive/_plans/')?
      Promise.resolve(new Response('{}',{status:403})):fetch(url,init);
    const r=await runSync();
    assert.equal(r.failed.length,1);
    assert.match(r.failed[0],/学习计划/);
    assert.equal(f.values.get(LOCAL_PLANS),raw);
    assert.deepEqual(await f.read(PLANS),bad);
    assert.ok((await f.read(DATA)).cards.local);
  }
});

test('完全上传下载先归档计划，缺文件跳过，下载期间编辑则停止覆盖',async()=>{
  const f=fixture();
  f.values.set(LOCAL_PLANS,JSON.stringify(book([plan('a')])));
  assert.ok((await forceDownloadAll()).skipped.includes('_plans'));
  f.seed(PLANS,cloudBook([plan('b')]));
  assert.ok((await forceUploadAll()).ok.includes('_plans'));
  assert.equal((await f.read(f.archives('_plans')[0])).items[0].id,'b');
  assert.equal((await f.read(PLANS)).items[0].id,'a');
  f.seed(PLANS,cloudBook([plan('c')]));
  const send=globalThis.fetch;
  let edit=true;
  globalThis.fetch=(url,init)=>{
    if (edit && url.includes('/archive/_plans/') && init.method==='PUT') {
      edit=false;
      f.values.set(LOCAL_PLANS,JSON.stringify(book([plan('d')])));
    }
    return send(url,init);
  };
  assert.ok((await forceDownloadAll()).failed.some(s=>s.includes('本机计划已修改')));
  assert.equal(readBook(f).selected,'d');
  assert.ok((await forceDownloadAll()).ok.includes('_plans'));
  assert.equal(readBook(f).selected,'c');
  assert.equal((await f.read(f.archives('_plans').at(-1))).items[0].id,'d');
});

test('不同设备分别调整新学日和预留天数，旧配置合并不清除预测设置',()=>{
  const a=cloudBook([plan('p',{studyMask:62,versions:{studyMask:1}})]);
  const b=cloudBook([plan('p',{reserve:3,versions:{reserve:1}})]);
  const merged=mergePlanPayloads(a,b);
  assert.deepEqual(merged,mergePlanPayloads(b,a));
  assert.equal(merged.items[0].studyMask,62);
  assert.equal(merged.items[0].reserve,3);
  assert.deepEqual(merged,mergePlanPayloads(merged,cloudBook([plan()])));
});
