import test from 'node:test';
import assert from 'node:assert/strict';
import { runSync, forceUploadAll, forceDownloadAll, b64encodeUtf8, syncDecodeContent } from '../src/sync.mjs';

function makeDb(cards, updatedAt = 100) {
  return {schemaVersion:1, updatedAt, cards, wrongs:{}, settings:{}, log:{}};
}
function fixture() {
  const values = new Map();
  const files = new Map();
  let seq = 1;
  const ctl = { archiveFailure: false, dataFailure: false, conflictOnce: false, onArchive: null };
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
    const path = new URL(url).pathname.split('/contents/')[1];
    const method = init.method || 'GET';
    if (method === 'GET' && path.endsWith('/')) {
      const rows = [...files].filter(([p]) => p.startsWith(path) && !p.slice(path.length).includes('/'))
        .map(([p,v]) => ({name:p.slice(path.length),sha:v.sha}));
      return rows.length ? json(200, rows) : json(404,{message:'Not Found'});
    }
    if (method === 'GET') {
      const f = files.get(path);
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
