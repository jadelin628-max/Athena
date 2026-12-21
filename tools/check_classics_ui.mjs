#!/usr/bin/env node
/* 大容量典籍与归档记录真实浏览器探针；隔离配置，不读取或修改用户浏览器。 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { buildProduct } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const mime = { '.html':'text/html; charset=utf-8', '.js':'application/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.webmanifest':'application/manifest+json' };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function server() {
  const probe = `window.__classicsCheck = {
    async open(sid) {
      flushSave();
      setSubject(sid);
      const started = performance.now();
      await loadDBAsync();
      flushSave();
      return { ms: performance.now() - started, stored: !!localStorage.getItem(dbKey()),
        dirty: saveDirty, cards: DATA.length, bytes: (localStorage.getItem(dbKey()) || '').length };
    },
    show(id) {
      currentView='learn';currentModule='cards';deck=[id];pos=0;frontier=0;pendingAdvance=false;
      document.getElementById('app').replaceChildren();renderLearnCard(id);
    },
    rate() { const id=deck[frontier];doRate(2);flushSave();return {id,lastR:DB.cards[id].lastR,state:DB.cards[id].state,old:DB.cards.yj01}; },
    archived(id) { return DB.cards[id] || null; },
    active(id) { return DATA.some(f => f.id === id); },
    ids() { return Object.keys(subjectList()); },
    async openAll() {
      const failures=[]; let longest=0, slowest='';
      for(const sid of Object.keys(subjectList())) {
        const result=await this.open(sid);
        if (!result.stored || result.dirty) failures.push(sid);
        if (result.ms > longest) { longest=result.ms; slowest=sid; }
      }
      let chars=0;for(let i=0;i<localStorage.length;i++) chars+=(localStorage.getItem(localStorage.key(i))||'').length;
      return {failures,chars,longest,slowest};
    }
  };`;
  const product = buildProduct().replace(/\}\)\(\);\s*$/, probe + '\n})();');
  assert.ok(product.includes('window.__classicsCheck'));
  return new Promise(resolve => {
    const srv = http.createServer((req,res) => {
      const rel = decodeURIComponent(new URL(req.url,'http://x').pathname).replace(/^\/+/, '') || 'index.html';
      if (rel === 'app.js') { res.writeHead(200,{'Content-Type':mime['.js']}); res.end(product); return; }
      const file = path.resolve(ROOT,rel);
      if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404);res.end();return; }
      res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'});
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0,'127.0.0.1',()=>resolve(srv));
  });
}

class CDP {
  constructor(url) {
    this.ws=new WebSocket(url);this.n=0;this.pending=new Map();
    this.ready=new Promise((resolve,reject)=>{this.ws.onopen=resolve;this.ws.onerror=reject;});
    this.ws.onmessage=event=>{const m=JSON.parse(event.data);if(m.id&&this.pending.has(m.id)){const p=this.pending.get(m.id);this.pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}};
  }
  async send(method,params={}) { await this.ready;const id=++this.n;return new Promise((resolve,reject)=>{this.pending.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}));}); }
  async eval(expression) { const r=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);return r.result.value; }
}

async function main() {
  const chrome=candidates.find(x=>x&&fs.existsSync(x));assert.ok(chrome,'找不到 Chrome/Edge');
  const srv=await server(), root=path.join(ROOT,'backup','scratch');fs.mkdirSync(root,{recursive:true});
  const profile=fs.mkdtempSync(path.join(root,'athena-classics-ui-'));
  const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions',
    '--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});
  let cdp;
  try {
    let port;for(let i=0;i<100;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(port)break;}catch{}await sleep(100);}
    assert.ok(port,'浏览器启动超时');
    const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
    await cdp.send('Page.enable');await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
    await cdp.send('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/index.html`});
    for(let i=0;i<150;i++){if(await cdp.eval("!!(window.__classicsCheck&&document.querySelector('.today-workspace'))"))break;await sleep(100);}
    assert.equal(await cdp.eval("!!(window.__classicsCheck&&document.querySelector('.today-workspace'))"),true,'应用启动');
    await cdp.eval(`localStorage.setItem('wujing_formula_srs_v1',JSON.stringify({cards:{yj01:{reps:7,ivl:3,due:1,lapses:0,state:'review',grad:1,step:0,diff:5,stab:2,fsrsInit:1,notes:'旧笔记',hist:[],lastR:1,ivlR:1},wjli00403:{reps:3,ivl:2,due:1,lapses:0,state:'review',grad:1,step:0,diff:5,stab:2,fsrsInit:1,notes:'长章旧笔记',hist:[],lastR:1,ivlR:1}},settings:{},log:{}}))`);
    const loaded=await cdp.eval("window.__classicsCheck.open('wujing')");
    assert.ok(loaded.cards>6000 && loaded.stored && !loaded.dirty,'五经大库可以加载并保存');
    assert.equal(await cdp.eval("window.__classicsCheck.archived('yj01').notes"),'旧笔记');
    assert.equal(await cdp.eval("window.__classicsCheck.active('yj01')"),false,'旧卡记录保留但不参与学习');
    assert.equal(await cdp.eval("window.__classicsCheck.archived('wjli00403').notes"),'长章旧笔记','长章拆分后旧记录保留');
    assert.equal(await cdp.eval("!window.__classicsCheck.active('wjli00403')&&window.__classicsCheck.active('wjli00403-p03')"),true,'旧长章归档，新分章可学习');
    await cdp.eval("window.__classicsCheck.show('wjli00403-p03')");
    assert.ok(await cdp.eval("document.querySelector('.front').textContent.includes('第21章')"),'拆分后的中庸章次可见');
    assert.equal(await cdp.eval("(()=>{document.querySelector('[data-action=reveal]').click();return document.querySelector('.answer-body')?.textContent.includes('自誠明');})()"),true,'分章正文可完整翻面');
    await cdp.eval("window.__classicsCheck.show('wjcq00001')");
    assert.equal(await cdp.eval("!!document.querySelector('[data-action=reveal]')"),true,'移动端显示原典卡和翻面按钮');
    assert.equal(await cdp.eval("document.documentElement.scrollWidth<=innerWidth+1"),true,'移动端无横向溢出');
    assert.equal(await cdp.eval("(()=>{const b=document.querySelector('[data-action=reveal]');if(!b)return false;b.click();return !!document.querySelector('.rating:not(.hidden)');})()"),true,'原典答案可展开');
    const rated=await cdp.eval('window.__classicsCheck.rate()');
    assert.ok(rated.id==='wjcq00001' && rated.lastR>0 && rated.state!=='new' && rated.old?.notes==='旧笔记','评分后新旧记录同时保留: '+JSON.stringify(rated));
    assert.equal(await cdp.eval("JSON.parse(localStorage.getItem('wujing_formula_srs_v1')).cards.wjli00403.notes"),'长章旧笔记','评分并保存后长章历史记录仍在');
    await cdp.eval(`localStorage.setItem('sishu_formula_srs_v1',JSON.stringify({cards:{zy07:{reps:7,ivl:3,due:1,lapses:0,state:'review',grad:1,step:0,diff:5,stab:2,fsrsInit:1,notes:'中庸旧笔记',hist:[],lastR:1,ivlR:1}},settings:{},log:{}}))`);
    await cdp.eval("window.__classicsCheck.open('sishu')");
    assert.equal(await cdp.eval("window.__classicsCheck.active('zy07')&&!window.__classicsCheck.active('sszy025')"),true,'完整的中庸旧章恢复学习，重复卡隐藏');
    assert.equal(await cdp.eval("window.__classicsCheck.archived('zy07').notes"),'中庸旧笔记','完整旧章恢复时保留记录');
    await cdp.eval("window.__classicsCheck.show('zy07')");
    assert.ok(await cdp.eval("document.querySelector('.front').textContent.includes('第22章')&&!document.querySelector('.front').textContent.includes('节选')"));
    assert.equal(await cdp.eval("(()=>{document.querySelector('[data-action=reveal]').click();return document.querySelector('.answer-body')?.textContent.includes('可以与天地参矣');})()"),true,'完整旧章可以翻面');
    await cdp.eval("window.__classicsCheck.show('ssmz13008')");
    assert.ok(await cdp.eval("document.querySelector('.front').textContent.includes('第8章')"),'孟子卡显示章次');
    assert.equal(await cdp.eval("(()=>{document.querySelector('[data-action=reveal]').click();const t=document.querySelector('.answer-body')?.textContent||'';return t.includes('見且猶不得亟')&&!t.includes('孟子正義');})()"),true,'孟子正文不混入异文脚注');
    assert.equal(await cdp.eval("window.__classicsCheck.active('ssdxz01')"),true,'朱熹补传可学习');
    await cdp.eval("window.__classicsCheck.show('ssdxz01')");
    assert.ok(await cdp.eval("document.querySelector('.front').textContent.includes('朱熹格物补传')&&!document.querySelector('.front').textContent.includes('所謂致知在格物者')"));
    assert.equal(await cdp.eval("(()=>{document.querySelector('[data-action=reveal]').click();return document.querySelector('.answer-body')?.textContent.includes('此謂知之至也');})()"),true,'朱熹补传完整翻面');
    await cdp.eval(`localStorage.setItem('poem_formula_srs_v1',JSON.stringify({cards:{pn04:{reps:7,ivl:3,due:1,lapses:0,state:'review',grad:1,step:0,diff:5,stab:2,fsrsInit:1,notes:'诗词旧笔记',hist:[],lastR:1,ivlR:1}},settings:{},log:{}}))`);
    await cdp.eval("window.__classicsCheck.open('poem')");
    assert.equal(await cdp.eval("window.__classicsCheck.archived('pn04').notes"),'诗词旧笔记','旧诗词卡改题面后保留笔记');
    await cdp.eval("window.__classicsCheck.show('pn04')");
    assert.ok(await cdp.eval("document.querySelector('.front').textContent.includes('《饮酒》')&&!document.querySelector('.front').textContent.includes('结庐在人境')"),'旧诗词正面按作品名回忆');
    assert.equal(await cdp.eval("(()=>{document.querySelector('[data-action=reveal]').click();const t=document.querySelector('.answer-body')?.textContent||'';return t.includes('结庐在人境')&&t.includes('欲辨已忘言');})()"),true,'旧诗词完整翻面');
    await cdp.eval("window.__classicsCheck.show('pf49')");
    assert.equal(await cdp.eval("(()=>{const b=document.querySelector('[data-action=reveal]');if(!b)return false;b.click();return [...document.querySelectorAll('.answer-body')].some(x=>x.textContent.includes('彭咸')&&x.textContent.includes('帝高阳'));})()"),true,'长诗完整翻面');
    assert.equal(await cdp.eval("document.documentElement.scrollWidth<=innerWidth+1"),true,'长诗在移动端没有横向溢出');
    const all=await cdp.eval('window.__classicsCheck.openAll()');
    assert.deepEqual(all.failures,[],'所有学科初始化后均可写入本地存储');
    const remaining=await cdp.eval(`(()=>{let lo=0,hi=6000000;while(lo+1<hi){const n=Math.floor((lo+hi)/2);try{localStorage.setItem('__quota_probe__','x'.repeat(n));lo=n;}catch(e){hi=n;}}localStorage.removeItem('__quota_probe__');return lo;})()`);
    console.log('PASS 典籍打开、补传与旧诗词翻面、评分和旧记录保留、长诗、移动端和所有学科写入');
    console.log('五经记录字符数:',loaded.bytes,'全部本地存储字符数:',all.chars,'测试环境剩余字符数:',remaining,'最慢加载毫秒:',Math.round(all.longest),all.slowest);
  } finally {
    try{cdp?.ws.close();}catch{}
    proc.kill();await new Promise(resolve=>{if(proc.exitCode!==null||proc.signalCode!==null)return resolve();const t=setTimeout(resolve,4000);proc.once('exit',()=>{clearTimeout(t);resolve();});});
    await new Promise(resolve=>srv.close(resolve));
    if(path.dirname(path.resolve(profile))===path.resolve(root)&&path.basename(profile).startsWith('athena-classics-ui-')){
      for(let i=0;i<10;i++){try{fs.rmSync(profile,{recursive:true,force:true});break;}catch{await sleep(250);}}
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
