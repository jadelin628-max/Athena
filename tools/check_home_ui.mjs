#!/usr/bin/env node
/* 首页今日入口真实界面检查：零 npm 依赖，临时独立浏览器配置，不读写用户浏览器。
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
  const probe = `window.__homeCheck = {
    async seed(mode) {
      flushSave(); setSubject('math3'); await loadDBAsync();
      Object.keys(subjectList()).forEach(s => localStorage.removeItem(s + '_formula_srs_v1'));
      const ids = Object.keys(subjectList()).filter(s => s !== 'math3');
      const data = (sid, card, wrong, learned) => {
        const id=subjectList()[sid].DATA[0].id;
        const db={schemaVersion:1,cards:{[id]:{...defaultCard(), ...(card ? {state:'review',due:Date.now()-1000,reps:1,stab:2,fsrsInit:1} : {})}},wrongs:{},settings:{dailyNew:0},custom:{},log:{detail:{},daily:{},studyTime:{}}};
        subjectList()[sid].DATA.forEach(f=>{if(!db.cards[f.id])db.cards[f.id]=defaultCard();});
        if (wrong) db.wrongs.fixture={...defaultWrongCard(),state:'review',due:Date.now()-1000,q:'测试错题',a:'测试答案'};
        if (learned) db.log.detail[todayStr()]={[id]:1};
        return db;
      };
      DB=data('math3',mode==='both',mode==='wrong'||mode==='both',true);saveDB();flushSave();
      if(mode==='others') ids.slice(0,10).forEach((sid,i)=>localStorage.setItem(sid+'_formula_srs_v1',JSON.stringify(data(sid,i!==0,i===0,false))));
      currentView='home';currentModule='cards';renderApp();
      return ids;
    },
    info(){return {subject:currentSubjectId,view:currentView,module:currentModule,ready:dbReadyForCurrent(),wrong:!!DB.wrongs.fixture};},
    home(){currentView='home';currentModule='cards';renderApp();}
  };`;
  const product = buildProduct().replace(/\}\)\(\);\s*$/, probe + '\n})();');
  assert.ok(product.includes('window.__homeCheck'), '测试钩子必须仅注入探针服务的产物');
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
  const server=await startServer(),url=`http://127.0.0.1:${server.address().port}/index.html`;
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'athena-home-ui-'));
  const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});
  let cdp,checks=0;const ok=(v,label)=>{assert.ok(v,label);console.log('PASS '+label);checks++;};
  try {
    let port;for(let i=0;i<80;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(port)break;}catch{}await sleep(100);}
    assert.ok(port,'浏览器启动失败');const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');
    const poll=async expr=>{for(let i=0;i<160;i++){try{if(await cdp.evalExpr(expr))return;}catch{}await sleep(100);}throw new Error('等待超时：'+expr);};
    const click=async selector=>ok(await cdp.evalExpr(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return false;e.click();return true;})()`),'点击 '+selector);
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cdp.send('Page.navigate',{url});
    await poll("!!(window.__homeCheck&&document.querySelector('.home-wrap'))");
    await cdp.evalExpr("window.__homeCheck.seed('wrong')");
    ok(await cdp.evalExpr("document.querySelector('.home-hero-summary').textContent.includes('错题待重做 1 张')&&!document.querySelector('.home-all-clear')"),'只有错题到期时显示任务且不误报完成');
    await click('[data-home-subject="math3"][data-home-task="wrong"]');
    ok(await cdp.evalExpr("window.__homeCheck.info().view==='wrong'&&window.__homeCheck.info().module==='wrong'"),'当前科错题入口进入错题模块');
    await cdp.evalExpr("window.__homeCheck.seed('both')");
    ok(await cdp.evalExpr("!!document.querySelector('[data-home-subject=math3][data-home-task=learn]')&&!!document.querySelector('[data-home-subject=math3][data-home-task=wrong]')"),'当前科知识卡与错题分别提供入口');
    const ids=await cdp.evalExpr("window.__homeCheck.seed('others')");
    ok(await cdp.evalExpr("document.querySelectorAll('.home-due-row').length===10"),'超过八个待学习科目时全部显示');
    ok(await cdp.evalExpr("!document.querySelector('.home-all-clear')"),'其他科仍有待办时不显示全部完成');
    ok(await cdp.evalExpr('document.documentElement.scrollWidth<=390'),'390 像素视口没有横向溢出');
    const out=path.join(ROOT,'backup/scratch/home-today-2026-12-12');fs.mkdirSync(out,{recursive:true});
    await sleep(500);let shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'home-mobile.png'),Buffer.from(shot.data,'base64'));
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'home-desktop.png'),Buffer.from(shot.data,'base64'));
    await cdp.evalExpr("document.documentElement.setAttribute('data-theme','dark')");
    ok(await cdp.evalExpr("document.documentElement.scrollWidth<=1440&&getComputedStyle(document.querySelector('.home-hero')).color!==getComputedStyle(document.querySelector('.home-hero')).backgroundColor"),'深色主题下首页可显示且无横向溢出');
    shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'home-dark-desktop.png'),Buffer.from(shot.data,'base64'));
    await click(`[data-home-subject="${ids[0]}"][data-home-task="wrong"]`);
    await poll(`window.__homeCheck.info().subject===${JSON.stringify(ids[0])}&&window.__homeCheck.info().view==='wrong'&&window.__homeCheck.info().ready`);
    ok(await cdp.evalExpr('window.__homeCheck.info().wrong'),'跨科错题入口加载目标科错题');
    await cdp.evalExpr('window.__homeCheck.home()');await click(`[data-home-subject="${ids[9]}"][data-home-task="learn"]`);
    await poll(`window.__homeCheck.info().subject===${JSON.stringify(ids[9])}&&window.__homeCheck.info().view==='learn'&&window.__homeCheck.info().ready`);
    ok(await cdp.evalExpr("window.__homeCheck.info().module==='cards'"),'跨科知识卡入口进入目标科学习页');
    await cdp.evalExpr("window.__homeCheck.seed('clear')");
    ok(await cdp.evalExpr("!!document.querySelector('.home-all-clear')&&!document.querySelector('.home-due-row')"),'所有到期任务完成后显示完成提示和空状态');
    console.log(`首页界面检查：${checks} 项通过。`);
  }finally{try{cdp?.ws.close();}catch{}proc.kill();await new Promise(r=>server.close(r));if(path.dirname(path.resolve(profile))===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('athena-home-ui-')){try{fs.rmSync(profile,{recursive:true,force:true});}catch{}}}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
