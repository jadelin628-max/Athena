#!/usr/bin/env node
/* 备份与恢复真实界面检查：零 npm 依赖，临时独立浏览器配置，不读写用户浏览器。
 * 仅在临时服务返回的构建中注入测试入口，项目产物不含测试钩子。
 * 使用 Node 原生 WebSocket（Node >=22）；CHROME_PATH 可指定 Chrome/Edge。
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { buildProduct } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];

function findChrome() {
  for (const p of CHROME_CANDIDATES) if (p && fs.existsSync(p)) return p;
  return null;
}

// —— 极简静态服务器（只读，serve 项目根） ——
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf'
};
function startServer() {
  const probe = `window.__backupCheck = {
    async seed() {
      await prepareStoreForBackup();
      deviceBackupKeys(Object.keys(subjectList())).forEach(k=>localStorage.removeItem(k));
      const id=DATA[0].id; window.__backupCardId=id;
      DB={schemaVersion:1,cards:{[id]:{...defaultCard(),state:'review',reps:3,stab:5,diff:4,fsrsInit:1,lastR:Date.now()-86400000,due:Date.now()+86400000}},
        settings:{dailyNew:0,importanceThreshold:'0'},wrongs:{},custom:{},log:{counts:{},revlogs:[{cid:id,t:10,r:1,k:'q',st:2,ivl:1}],quiz:[{t:10,reportVersion:2,total:1,pct:0}]},updatedAt:10};
      DATA.forEach(f=>{if(!DB.cards[f.id])DB.cards[f.id]=defaultCard();});
      saveDB();flushSave();await prepareStoreForBackup();await idbSet(dbKey(),DB);
      localStorage.setItem('athena_act_v1',JSON.stringify({woops:[{id:'w',wish:'阅读',outcome:'完成',obstacle:'分心',planIf:'早餐后',planThen:'读一页'}],habits:[{id:'h',title:'阅读',parentId:null,toleranceDays:2,missCount:0,doneDates:[]}]}));
      const f=focusDefaultState();f.units=[{id:'u',chainId:f.chains[0].id,taskText:'阅读',typeKey:'focus',startedAt:1,endedAt:2,minutes:25}];
      localStorage.setItem('athena_focus_v1',JSON.stringify(f));
      localStorage.setItem('athena_appearance_v1',JSON.stringify({v:1,theme:'dark',immersive:false,cardBadges:['cat'],statsTags:['due']}));
      localStorage.setItem('athena_global_prefs_v1',JSON.stringify({dailyNew:0,importanceThreshold:'0'}));
      localStorage.setItem('athena_quiz_session_v1:math3:cards',JSON.stringify({v:1,savedAt:Date.now(),session:{mode:'cards',qs:[{id,cat:DATA[0].cat,done:false}],idx:0,answers:[],pendingSettle:{},startedAt:Date.now(),qAt:Date.now(),report:null}}));
      localStorage.setItem('athena_sync',JSON.stringify({enabled:false,token:'fixture-token-excluded',repo:'fixture/fixture'}));
      localStorage.setItem('unrelated-backup-fixture','keep');
      this.settings();
    },
    settings(){currentModule='cards';currentView='settings';renderSettings._tab='data';renderApp();},
    syncStorageCheck(){
      const day='2026-12-18';
      DB.log.daily={[day]:5}; DB.wrongs.temporary={q:'测试',state:'new'};
      saveDB(); flushSave();
      DB.log.daily[day]=7; delete DB.wrongs.temporary;
      saveDB(); flushSave();
      const d=JSON.parse(localStorage.getItem(dbKey()));
      const key=JSON.stringify(['daily',day,'']);
      const count=Object.values(d.log.syncCounterV1.devices).reduce((n,v)=>n+(v.plus[key]||0),0);
      return {daily:d.log.daily[day], count, deleted:!!d.syncRecordsV1.deletes.wrongs.temporary};
    },
    syncRetryCheck(){
      const day='2026-12-18', before=JSON.parse(localStorage.getItem(dbKey()));
      DB.log.daily[day]++;
      const original=Storage.prototype.setItem;let failed=false;
      Storage.prototype.setItem=function(k,v){
        if(k===dbKey()&&!failed){failed=true;throw new DOMException('fixture quota','QuotaExceededError');}
        return original.call(this,k,v);
      };
      try { saveDB();saveDB(true);flushSave(); } finally { Storage.prototype.setItem=original; }
      flushSave();
      const d=JSON.parse(localStorage.getItem(dbKey()));
      const key=JSON.stringify(['daily',day,'']);
      const count=Object.values(d.log.syncCounterV1.devices).reduce((n,v)=>n+(v.plus[key]||0),0);
      return {failed,daily:d.log.daily[day],count,advanced:d.updatedAt>before.updatedAt};
    },
    async mutate(){
      window.__backupCardId=window.__backupCardId||Object.keys(DB.cards).find(id=>DB.cards[id].reps>0);
      DB.cards[window.__backupCardId].reps=99;saveDB();flushSave();await prepareStoreForBackup();await idbSet(dbKey(),DB);
      localStorage.setItem('athena_act_v1',JSON.stringify({woops:[],habits:[{id:'h1'},{id:'h2'}]}));
      localStorage.setItem('athena_appearance_v1',JSON.stringify({v:1,theme:'light',immersive:false,cardBadges:['cat'],statsTags:['due']}));
    },
    preview(data){return previewDeviceBackup(data);},
    enableSync(){const c=syncCfg();c.enabled=true;saveSyncCfg(c);},
    async info(){
      const saved=JSON.parse(localStorage.getItem(dbKey()));
      const used=Object.values(saved.cards).find(c=>c.reps>0);
      const shadow=await deviceBackupMirror().read([dbKey()]);
      const j=await deviceBackupMirror().readJournal();
      return {reps:used?.reps,habits:JSON.parse(localStorage.getItem('athena_act_v1')||'{}').habits?.length,
        theme:JSON.parse(localStorage.getItem('athena_appearance_v1')||'{}').theme,
        dailyNew:JSON.parse(localStorage.getItem('athena_global_prefs_v1')||'{}').dailyNew,
        hasQuiz:!!localStorage.getItem('athena_quiz_session_v1:math3:cards'),paused:isDeviceBackupSyncPaused(),
        credentialKept:syncCfg().token==='fixture-token-excluded',unrelatedKept:localStorage.getItem('unrelated-backup-fixture')==='keep',
        mirrorMatches:shadow[dbKey()]===JSON.stringify(saved),phase:j?.phase,verified:j?.receipt?.verified};
    },
    failWrite(){const original=Storage.prototype.setItem;let once=true;Storage.prototype.setItem=function(k,v){if(once&&k==='athena_act_v1'){once=false;throw new DOMException('fixture quota','QuotaExceededError');}return original.call(this,k,v);};},
    async interrupt(){const m=deviceBackupMirror();const j=await m.readJournal();j.phase='applying';await m.commit({},j);const d=JSON.parse(localStorage.getItem(dbKey()));Object.values(d.cards).filter(c=>c.reps>0).forEach(c=>c.reps=42);localStorage.setItem(dbKey(),JSON.stringify(d));}
  };
  downloadJson=function(payload,name){window.__backupExport={payload,name};};`;
  const product = buildProduct().replace(/\}\)\(\);\s*$/, probe + '\n})();');
  assert.ok(product.includes('window.__backupCheck'), '测试钩子必须仅注入探针服务的产物');
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      if (rel === 'app.js') { res.writeHead(200, { 'Content-Type': MIME['.js'] }); res.end(product); return; }
      const file = path.normalize(path.join(ROOT, rel));
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('404'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

// —— 极简 CDP 客户端（原生 WebSocket） ——
class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      }
    };
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalExpr(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + (r.exceptionDetails.exception?.description || ''));
    return r.result.value;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));



async function main(){
  const chrome=findChrome();assert.ok(chrome,'找不到 Chrome/Edge');
  const server=await startServer();const url=`http://127.0.0.1:${server.address().port}/index.html`;
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'athena-backup-ui-'));
  const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});
  let cdp;let checks=0;
  const ok=(cond,label)=>{assert.ok(cond,label);console.log('PASS '+label);checks++;};
  try{
    let port;for(let i=0;i<80;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(port)break;}catch{}await sleep(100);}
    assert.ok(port,'浏览器启动失败');const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__backupNetworkCalls=0;const f=window.fetch;window.fetch=function(url,...args){if(String(url).includes('api.github.com')){window.__backupNetworkCalls++;return Promise.reject(new Error('fixture network blocked'));}return f.call(this,url,...args);};`});
    const poll=async expr=>{for(let i=0;i<160;i++){try{if(await cdp.evalExpr(expr))return;}catch{}await sleep(100);}throw new Error('等待超时：'+expr);};
    const load=async()=>{await cdp.send('Page.navigate',{url});await poll("!!(window.__backupCheck&&document.querySelector('.home-wrap'))");};
    const click=async selector=>{ok(await cdp.evalExpr(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});if(!b)return false;b.click();return true;})()`),'点击 '+selector);};
    const info=()=>cdp.evalExpr('window.__backupCheck.info()');
    await load();await cdp.evalExpr('window.__backupCheck.seed()');
    const syncStorage=await cdp.evalExpr('window.__backupCheck.syncStorageCheck()');
    ok(syncStorage.daily===7&&syncStorage.count===7&&syncStorage.deleted,'真实落盘捕获逐设备统计与错题删除标记');
    const retry=await cdp.evalExpr('window.__backupCheck.syncRetryCheck()');
    ok(retry.failed&&retry.daily===8&&retry.count===8&&retry.advanced,'本地保存失败重试不重复累计，真实修改的时间戳保留');
    await cdp.evalExpr('window.__backupCheck.seed()');await click('[data-action="exportdevice"]');
    await poll('!!window.__backupExport');const exported=await cdp.evalExpr('window.__backupExport');const payload=exported.payload;
    ok(payload.format==='athena-device-backup'&&exported.name.includes('完整备份'),'完整备份使用独立格式与明确文件名');
    ok(!JSON.stringify(payload).includes('fixture-token-excluded')&&!payload.storage.athena_sync,'同步凭据不进入文件');
    ok(!!payload.storage.athena_act_v1&&!!payload.storage.athena_focus_v1&&!!payload.storage['athena_quiz_session_v1:math3:cards'],'行动与自测会话完整导出');
    await cdp.evalExpr('window.__backupCheck.mutate()');
    await cdp.evalExpr(`window.__backupCheck.preview(${JSON.stringify(payload)})`);
    ok(await cdp.evalExpr("!!document.querySelector('dialog[open] .backup-summary')"),'恢复前显示内容摘要与本机数量');
    const screenshot=await cdp.send('Page.captureScreenshot',{format:'png'});const out=path.join(ROOT,'backup/scratch/device-backup-2026-12-12');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'restore-preview-mobile.png'),Buffer.from(screenshot.data,'base64'));
    await click('#backup-cancel');ok((await info()).reps===99,'取消预览不覆盖本机数据');
    let rejected=false;try{await cdp.evalExpr(`window.__backupCheck.preview(${JSON.stringify({...payload,version:99})})`);}catch{rejected=true;}
    ok(rejected&&(await info()).reps===99,'不兼容文件被拒绝且不修改本机');
    await cdp.evalExpr(`window.__backupCheck.preview(${JSON.stringify(payload)})`);await cdp.evalExpr('window.__backupCheck.enableSync()');
    await cdp.evalExpr("sessionStorage.athena_running_plan_v1='legacy'");
    await click('#backup-confirm');
    await poll("!!(window.__backupCheck&&document.querySelector('.home-wrap'))");let state=await info();
    ok(await cdp.evalExpr('!sessionStorage.athena_running_plan_v1'),'完整恢复清除旧标签页的运行计划');
    ok(state.reps===3&&state.habits===1&&state.theme==='dark'&&state.dailyNew===0,'重载后学习、行动与偏好均恢复');
    await poll("window.__backupCheck.info().then(s=>s.mirrorMatches)");state=await info();
    ok(state.hasQuiz&&state.mirrorMatches&&state.phase==='complete'&&state.verified,'会话保留，两份学习库一致并保存核对结果');
    ok(state.credentialKept&&state.unrelatedKept,'保留本机凭据及无关站点数据');
    await sleep(1400);ok((await info()).paused&&(await cdp.evalExpr('window.__backupNetworkCalls'))===0,'恢复后启动自动同步被暂停，无云端请求');
    await cdp.evalExpr('window.__backupCheck.settings()');await poll("(document.querySelector('.backup-status')?.textContent||'').includes('已逐项核对')");
    ok(await cdp.evalExpr("document.querySelector('.backup-status').textContent.includes('1 条评分记录')"),'设置页可查看恢复后的核对摘要');
    await click('[data-action="backupbefore"]');await poll("window.__backupExport?.name==='Athena-恢复前副本.json'");const previous=await cdp.evalExpr('window.__backupExport.payload');
    ok(Object.values(JSON.parse(previous.storage.math3_formula_srs_v1).cards).some(c=>c.reps===99)&&!JSON.stringify(previous).includes('fixture-token-excluded'),'恢复前副本可下载并排除凭据');
    await cdp.evalExpr('window.__backupCheck.mutate()');await cdp.evalExpr(`window.__backupCheck.preview(${JSON.stringify(payload)})`);await cdp.evalExpr('window.__backupCheck.failWrite()');await click('#backup-confirm');
    await poll("(document.querySelector('.backup-result')?.textContent||'').includes('已回退')");state=await info();
    ok(state.reps===99&&state.habits===2&&state.theme==='light'&&state.mirrorMatches,'模拟配额写入失败后两份存储和设置回退');await click('#backup-cancel');
    const legacy={format:'formula-memory',version:2,subject:'math3',db:{cards:{[Object.keys(JSON.parse(payload.storage.math3_formula_srs_v1).cards)[0]]:{state:'review',reps:7,lastR:10,due:Date.now()+86400000,stab:5}},settings:{dailyNew:0},wrongs:{},log:{revlogs:[{cid:'c',t:10,r:1,k:'q'}],quiz:[]},updatedAt:20}};
    await cdp.evalExpr(`window.__backupCheck.preview(${JSON.stringify(legacy)})`);await click('#backup-confirm');await poll("!!(window.__backupCheck&&document.querySelector('.home-wrap'))");state=await info();
    ok(state.reps===7&&state.habits===2&&state.theme==='light'&&!state.hasQuiz,'旧单科备份兼容且不覆盖行动、外观，旧会话被清理');
    await cdp.evalExpr('window.__backupCheck.interrupt()');await load();state=await info();
    ok(state.reps===99&&state.mirrorMatches&&state.phase==='rolled-back','启动时发现未完成恢复，自动回退两份学习库');
    ok(await cdp.evalExpr('document.documentElement.scrollWidth<=390'),'390像素移动视口无横向溢出');
    await cdp.evalExpr("localStorage.setItem('athena_backup_restore_in_progress_v1','fixture');true");
    await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"indexedDB.open=function(){throw new Error('fixture unavailable');};"});
    await cdp.send('Page.navigate',{url});
    await poll("(document.querySelector('#app')?.textContent||'').includes('保障记录暂不可用')");
    ok(!(await cdp.evalExpr("!!document.querySelector('.home-wrap')")),'恢复未完成而备用存储不可用时停止加载部分数据');
    console.log(`备份与恢复界面检查：${checks} 项通过。`);
  }finally{try{cdp?.ws.close();}catch{}proc.kill();await new Promise(r=>server.close(r));if(path.dirname(path.resolve(profile))===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('athena-backup-ui-')){try{fs.rmSync(profile,{recursive:true,force:true});}catch{}}}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
