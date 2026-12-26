#!/usr/bin/env node
/* 真实操作检查：零 npm 依赖，使用临时独立浏览器配置，不读写用户浏览器。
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

const LINEAR = true;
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
  const product = buildProduct();
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      if (srv.blockBank && rel === 'data/bank_math3.js') { res.writeHead(503); res.end('test failure'); return; }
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
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + (r.exceptionDetails.exception?.description || ''));
    return r.result.value;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));


async function main(){
 const chrome=findChrome();assert.ok(chrome,'找不到 Chrome/Edge');const server=await startServer();const url=`http://127.0.0.1:${server.address().port}/index.html`;
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'athena-experience-ui-'));const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});let cdp,checks=0;
 const ok=(v,label)=>{assert.ok(v,label);console.log('PASS '+label);checks++;};
 try{
 let port;for(let i=0;i<80;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(port)break}catch{}await sleep(100)}assert.ok(port);
 const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"window.__experienceErrors=[];addEventListener('error',e=>window.__experienceErrors.push(String(e.message)));addEventListener('unhandledrejection',e=>window.__experienceErrors.push(String(e.reason)));"});await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 const poll=async exp=>{for(let i=0;i<120;i++){try{if(await cdp.evalExpr(exp))return}catch{}await sleep(100)}throw Error('等待超时 '+exp)};
 const realClick=async selector=>{
   // 滚动后的固定栏与浏览器布局需经过一帧后再计算真实命中坐标。
   await cdp.evalExpr(`(()=>{const all=[...document.querySelectorAll(${JSON.stringify(selector)})];const e=all.find(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(x).visibility!=='hidden'&&!x.disabled});if(e)e.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});})()`);
   // 触摸滚动惯性可能继续改变元素坐标，等待其结束后再点击。
   await sleep(500);
   let point;
   for (let attempt=0;attempt<8;attempt++) {
    point=await cdp.evalExpr(`(()=>{const all=[...document.querySelectorAll(${JSON.stringify(selector)})];const e=all.find(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(x).visibility!=='hidden'&&!x.disabled});if(!e)return null;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;const hit=document.elementFromPoint(x,y);return {x,y,hit:!!hit&&(hit===e||e.contains(hit)),target:e.outerHTML.slice(0,180),level:e.closest('.focus-tree-row')?.dataset.level,outer:hit?hit.outerHTML.slice(0,180):'', rect:r.toJSON(), cs:{position:getComputedStyle(e).position, transform:getComputedStyle(e.closest('.rating')||e).transform, bottom:getComputedStyle(e.closest('.rating')||e).bottom, dock:getComputedStyle(document.documentElement).getPropertyValue('--dock-h')}}})()`);
    if(point&&point.hit)break;
    await sleep(200);
   }
   if(!point||!point.hit){console.log('BLOCKED',selector,point, 'VIEW', await cdp.evalExpr("document.querySelector('#app')?.innerText.slice(0,400)"));throw Error('元素不可点击 '+selector)}
   await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',clickCount:1});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',clickCount:1});
   console.log('PASS 实际点击 '+selector);checks++;
 };
 const click=realClick;
 const openStatsSettings=async()=>{await click('.learn-more-trigger');await click('.learn-more-menu [data-action="statstagcfg"]');};
 const key=async name=>{
  const codes={ArrowLeft:37,ArrowRight:39,ArrowDown:40,Escape:27,Enter:13};
  const down={type:'keyDown',key:name,code:name,windowsVirtualKeyCode:codes[name],nativeVirtualKeyCode:codes[name]};
  if (name==='Enter') { down.text='\r'; down.unmodifiedText='\r'; }
  await cdp.send('Input.dispatchKeyEvent',down);
  await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:name,code:name,windowsVirtualKeyCode:codes[name],nativeVirtualKeyCode:codes[name]});
 };
 const contrast=selector=>`(()=>{const c=getComputedStyle(document.querySelector(${JSON.stringify(selector)}));const rgb=x=>(x.match(/[0-9.]+/g)||[]).slice(0,3).map(Number);const lum=x=>rgb(x).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const a=lum(c.color),b=lum(c.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)})()`;
 const snap=async name=>{
  const dir=path.join(ROOT,'backup/scratch/linear-modules');fs.mkdirSync(dir,{recursive:true});
  const shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(shot.data,'base64'));
 };
 const fill=async(sel,value)=>ok(await cdp.evalExpr(`(()=>{const x=document.querySelector(${JSON.stringify(sel)});if(!x)return false;x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));return true})()`),'填写 '+sel);
 const clickText=async text=>{
  const found=await cdp.evalExpr(`(()=>{document.querySelectorAll('[data-experience-click]').forEach(e=>e.removeAttribute('data-experience-click'));const x=[...document.querySelectorAll('button')].find(e=>{const r=e.getBoundingClientRect();return e.textContent.trim()===${JSON.stringify(text)}&&r.width>0&&r.height>0&&!e.disabled});if(!x)return false;x.setAttribute('data-experience-click','1');return true})()`);
  if(!found)throw Error('找不到可见按钮 '+text);return realClick('[data-experience-click="1"]');
 };
 if (process.argv.includes('--courses-only')) {
  const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'content/manifest.json'),'utf8'));
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap')");
  for (const sid of manifest.subjects) {
    await cdp.evalExpr("localStorage.setItem('formula_app_subject',"+JSON.stringify(sid)+")");
    await cdp.send('Page.navigate',{url:url+'?course='+sid});
    const selector='[data-home-subject="'+sid+'"][data-home-task="learn"]';
    await poll("location.search==='?course="+sid+"' && !!document.querySelector("+JSON.stringify(selector)+")");
    await click(selector);
    await poll("!!document.querySelector('.learn-wrap,.builder')");
    await click('#subnav [data-arg="help"]');
    await click('.chapter-exam summary');
    await poll("!!document.querySelector('.exam-draft')");
    ok(await cdp.evalExpr("document.querySelector('.exam-actions button.primary').disabled&&!document.querySelector('.exam-reference')"),sid+' 作答前隐藏答案');
    await cdp.evalExpr(`(()=>{const d=document.querySelector('.exam-draft');d.value='独立回答';d.dispatchEvent(new Event('input'));window.beforeExam=localStorage.athena_construct_v1;})()`);
    await click('.exam-actions button.primary');
    await click('.exam-stage label');
    ok(await cdp.evalExpr("!!document.querySelector('.exam-reference').textContent.trim()&&document.querySelector('.exam-actions output').textContent.includes('1 / 3')&&window.beforeExam===localStorage.athena_construct_v1&&document.documentElement.scrollWidth<=innerWidth+1"),sid+' 核对与自评不改变建构进度');
    if (sid==='math3'||sid==='poem') {
      const prior=await cdp.evalExpr("document.querySelector('.exam-prompt').textContent");
      await click('.exam-actions button.primary');
      if (sid==='poem') {
        ok(await cdp.evalExpr("document.querySelector('.exam-select').selectedIndex===0&&document.querySelector('.exam-prompt').textContent!=="+JSON.stringify(prior)+"&&!document.querySelector('.exam-reference')"),'抽背先切同章下一篇');
        await cdp.evalExpr("(()=>{const s=document.querySelector('.exam-select');s.selectedIndex=1;s.dispatchEvent(new Event('change'));})()");
      }
      ok(await cdp.evalExpr("document.querySelector('.exam-select').selectedIndex===1&&!document.querySelector('.exam-draft').value&&!document.querySelector('.exam-reference')"),sid+' 切章清空答案与自评');
    }
    if(manifest.banks.includes(sid)) {
      await click('#subnav [data-arg="bank"]');
      await poll("!!document.querySelector('.bank-item-main')");
      await click('.bank-item-main');
      await poll("!!document.querySelector('.bank-answer')");
      if(!['math3','stats','econ'].includes(sid))
        ok(await cdp.evalExpr("document.querySelectorAll('.bank-attribution a').length===2"),sid+' 原卷与许可');
    }
    ok(await cdp.evalExpr("!window.__experienceErrors.length && document.documentElement.scrollWidth<=innerWidth+1"),sid+' 无异常和页面横溢');
  }
  console.log('PASS 全科学习与题库',checks);
  return;
 }
 if (process.argv.includes('--construct-only')) {
  const openStage = async phase => {
    await cdp.send('Page.navigate',{url:url+'?stage='+phase});
    await poll("!!document.querySelector('.home-wrap')");
    const session={v:1,bySubject:{math3:{mode:'construct',queue:['lim01'],seed:['lim01'],cards:{lim01:{phase,diagnosed:'yes'}}}}};
    await cdp.evalExpr("localStorage.setItem('athena_construct_v1',"+JSON.stringify(JSON.stringify(session))+")");
    await click('[data-home-subject="math3"][data-home-task="learn"]');
    await poll("!!document.querySelector('.construct-card')");
  };
  await cdp.send('Page.navigate',{url:url+'?dashboard'});
  await poll("!!document.querySelector('.subject-dashboard')");
  const screen = async width => {
    await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:880,deviceScaleFactor:1,mobile:width<800});
    await sleep(250);
    ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth+1&&!window.__experienceErrors.length"),width+' 像素面板无溢出或异常');
  };
  await screen(320);
  ok(await cdp.evalExpr("document.querySelectorAll('.week-day').length===7"),'首页七日图完整');
  await click('.week-switch [value=minutes]');
  await click('.week-day:first-child');
  ok(await cdp.evalExpr("document.querySelector('.week-value').textContent.includes('分钟')&&document.querySelector('.week-day:first-child').getAttribute('aria-pressed')==='true'"),'首页可切换指标和日期');
  await screen(390);
  await cdp.evalExpr('window.scrollTo(0,0)');
  await snap('dashboard-home');
  await cdp.evalExpr("const period=document.querySelector('.week-period');period.value='7';period.dispatchEvent(new Event('change'))");
  ok(await cdp.evalExpr("document.querySelector('.week-day').title.includes(' 至 ')&&document.querySelector('.week-value').textContent.includes('分钟')"),'七周聚合保留指标');
  await screen(1280);
  await click('[data-shell="stats"]');
  await poll("!!document.querySelector('.chapter-row')");
  ok(await cdp.evalExpr("document.querySelector('.chapter-pulse').innerText.includes('可估计')"),'复习风险列有估计范围');
  await snap('chapter-stats');
  await click('#stats-tab-calendar');
  ok(await cdp.evalExpr("!document.querySelector('#stats-tab-distribution')&&document.querySelectorAll('.activity-dots .activity-day:empty').length===56"),'移除重复分布并展示八周日期');
  await screen(998); await snap('calendar-compact');
  await screen(320); await click('.heat-expand-btn');
  ok(await cdp.evalExpr("document.querySelectorAll('.activity-days .activity-day').length===182"),'展开半年日历');
  await screen(390); await snap('calendar-mobile');
  await screen(1280); await click('#stats-tab-overview');
  await click('.chapter-row');
  await poll("!!document.querySelector('.atlas-search input')");
  ok(await cdp.evalExpr("document.querySelector('.net-select').value!=='all'"),'统计直达章节网络');
  await cdp.evalExpr("document.querySelector('.atlas-search input').focus()");
  await click('.atlas-match');
  await poll("!!document.querySelector('.atlas-routes')");
  await sleep(800);
  ok(await cdp.evalExpr("document.querySelector('.net-stage').getBoundingClientRect().right<=document.querySelector('.net-panel').getBoundingClientRect().left"),'详情与桌面画布分栏');
  await snap('network-wide');
  const pinned=await cdp.evalExpr("AthenaNetwork.debug().selected");
  await click('.net-panel-close'); await sleep(500);
  ok(await cdp.evalExpr("!document.querySelector('.net-panel.on')&&AthenaNetwork.debug().selected")==pinned && !!pinned,'关闭详情保持选中');
  await click('.atlas-origin');
  await screen(390);
  await snap('network-mobile');
  await click('.atlas-routes button:nth-child(2)');
  await sleep(800);
  ok(await cdp.evalExpr("document.querySelector('.net-stat').innerText.includes('前置 ·')"),'只追溯严格前置');
  ok(await cdp.evalExpr("document.querySelectorAll('.net-label.on').length===3"),'窄屏同时显示起点与两个前置标题');
  await snap('network-path');
  await click('.study-filter[value=fresh]');
  ok(await cdp.evalExpr("document.querySelector('.study-filter[value=fresh]').getAttribute('aria-pressed')==='true'"),'按未学筛选');
  await click('.study-color');
  ok(await cdp.evalExpr("!document.querySelector('.study-filter')"),'章节配色清除状态筛选');
  await poll("!!document.querySelector('.atlas-origin')");
  await screen(320);
  await click('.atlas-tools .net-btn');
  await poll("!document.querySelector('.atlas-origin')");
  await screen(390);
  await openStage(1);
  ok(await cdp.evalExpr("document.querySelectorAll('.builder-path li').length===6&&document.querySelector('.builder-path [aria-current=step]').textContent.includes('研读')"),'六阶段准确定位');
  await cdp.evalExpr('window.scrollTo(0,0)');
  await snap('builder-mobile');
  const chooseChapter = async cat => {
    await cdp.evalExpr("(()=>{const s=document.querySelector('.chapter-picker');s.value="+JSON.stringify(cat)+";s.dispatchEvent(new Event('change'));})()");
    await poll("document.querySelector('.chapter-picker').value==="+JSON.stringify(cat));
  };
  await chooseChapter('linalg');
  ok(await cdp.evalExpr("document.querySelector('.builder-path [aria-current]').innerText.includes('诊断')"),'跨过起步章选择线性代数');
  await chooseChapter('limit');
  ok(await cdp.evalExpr("document.querySelector('.builder-path [aria-current]').innerText.includes('研读')"),'切回章节保留阶段');
  await click('.builder-heading .context-help-trigger');
  ok(await cdp.evalExpr("!!document.querySelector('.builder-heading details[open]')"),'建构说明收进帮助入口');
  await cdp.evalExpr("localStorage.setItem('athena_construct_v1',JSON.stringify({v:1,bySubject:{math3:{mode:'construct',seed:['lim02','lim18'],queue:['lim02','lim18'],cards:{lim02:{phase:1},lim18:{phase:2,fails:1}}}}}))");
  await click('#menuToggle'); await sleep(320);
  await click('#drawer [data-action="nav"][data-arg="statistics"]');
  ok(await cdp.evalExpr("document.querySelector('.study-outlook').innerText.includes('4 张未完成')"),'按当前课程补全旧队列的前置统计');
  await click('.study-outlook .route-entry:last-child');
  await poll("!!document.querySelector('.route-start')");
  await sleep(850);
  ok(await cdp.evalExpr("document.querySelector('.route-line').children.length===4&&document.querySelector('.net-stat').innerText.includes('前置 · 3 层')&&JSON.parse(localStorage.athena_construct_v1).bySubject.math3.queue.join(',')==='lim02,lim18'"),'统计打开建构路线不改队列');
  ok(await cdp.evalExpr("document.querySelectorAll('.net-label.on').length===5"),'三层建构路线的五个节点均有可见标题');
  await snap('study-route');
  await click('.route-start');
  await poll("!!document.querySelector('.construct-card')");
  ok(await cdp.evalExpr("JSON.parse(localStorage.athena_construct_v1).bySubject.math3.queue[0]==='lim18'&&document.querySelector('.builder-path [aria-current]').innerText.includes('论证')&&!!document.querySelector('.construct-self-input')"),'确认补缺后从原阶段继续');
  await click('.builder-rail .route-entry');
  await click('.route-back');
  await poll("!!document.querySelector('.construct-card')");
  await openStage(1);
  await screen(1280);
  await snap('builder-wide');
  await click('[data-shell="stats"]');
  await poll("!!document.querySelector('.path-overview .study-key')");
  ok(await cdp.evalExpr("document.querySelectorAll('.study-key>div').length===5&&document.querySelector('.path-overview').textContent.includes('建构阶段分布')"),'建构统计采用阶段分布');
  await screen(390);
  await snap('dashboard-stats');
  await openStage(1);
  ok(await cdp.evalExpr("!!document.querySelector('.teaching-draft')&&!document.querySelector('.construct-answer')"),'先试不泄露原文');
  await cdp.evalExpr("(()=>{const a=document.querySelector('.teaching-draft');a.value='先写出极限和夹逼依据';a.dispatchEvent(new Event('input'));})()");
  await click('[data-action=creveal]');
  ok(await cdp.evalExpr("!!document.querySelector('.construct-card .construct-answer')&&!document.querySelector('.construct-step-why')"),'普通卡研读显示原文，不拼接理由');
  await click('[data-action=cjudge][data-arg=explained]');
  ok(await cdp.evalExpr("(()=>{const r=JSON.parse(localStorage.athena_construct_v1).bySubject.math3.cards.lim01;return r.phase===3&&r.done[1]&&r.done[2]&&!r.streak})()"),'合并核对只推进至补全，不计独立成功');
  await cdp.evalExpr("localStorage.setItem('formula_app_subject','corp')");
  await cdp.send('Page.navigate',{url:url+'?guide5'});
  await poll("!!document.querySelector('.home-wrap')");
  await cdp.evalExpr("localStorage.setItem('athena_construct_v1',JSON.stringify({v:1,bySubject:{corp:{mode:'construct',seed:['tv01'],queue:['tv01'],cards:{tv01:{phase:1}}}}}))");
  await cdp.evalExpr("document.querySelector('[data-home-subject=corp][data-home-task=learn]').click()");
  await poll("!!document.querySelector('.guided-reasoning')");
  await screen(641);
  ok(await cdp.evalExpr("document.querySelectorAll('.guided-reasoning li').length===3&&!document.body.innerText.includes('把这一句和前后连起来')"),'财务管理目标按因果推演');
  await snap('guided-corp');
  await cdp.evalExpr("localStorage.setItem('formula_app_subject','dsa')");
  await cdp.send('Page.navigate',{url:url+'?course6'});
  await poll("!!document.querySelector('.home-wrap')");
  await cdp.evalExpr("localStorage.setItem('athena_construct_v1', JSON.stringify({v:1,bySubject:{dsa:{mode:'construct',seed:['dsa22'],queue:['dsa22'],cards:{dsa22:{phase:1,diagnosed:'yes'}}}}}))");
  await click('[data-home-subject="dsa"][data-home-task="learn"]');
  await poll("!!document.querySelector('.guided-reasoning')");
  ok(await cdp.evalExpr("document.querySelectorAll('.guided-reasoning li').length===1&&!document.querySelector('[data-action=cadvance]')"),'熟悉卡先预测，未展开不能跳步');
  await click('[data-action=creveal]');
  ok(await cdp.evalExpr("document.querySelectorAll('.guided-reasoning li').length===3"),'背包推演恢复完整步骤');
  await snap('dsa-predict');
  await click('#subnav [data-arg="statistics"]');
  await poll("!!document.querySelector('.bridge-list summary')");
  await click('.bridge-list summary');
  await poll("!!document.querySelector('.bridge-pair summary')");
  await click('.bridge-pair summary');
  await poll("!!document.querySelector('.bridge-link')");
  await snap('dsa-bridges');
  await click('.bridge-link');
  await poll("!!document.querySelector('.atlas-origin')");
  ok(await cdp.evalExpr("JSON.parse(localStorage.athena_construct_v1).bySubject.dsa.queue[0]==='dsa22'"),'跨章依赖进入网络不修改队列');
  await screen(390);
  await cdp.evalExpr("localStorage.setItem('formula_app_subject','math3')");
  await openStage(3);
  ok(await cdp.evalExpr("!document.querySelector('.builder-rail .route-entry')"),'补全前不提供路线线索');
  ok(await cdp.evalExpr("document.querySelector('.construct-step-row.masked').innerText.includes('＿＿')"),'补全先显示空缺');
  await click('[data-action="creveal"]');
  ok(await cdp.evalExpr("!document.querySelector('.construct-step-row.masked').innerText.includes('＿＿')"),'核对后显示原文');
  await openStage(4);
  ok(await cdp.evalExpr("!document.querySelector('.construct-card-title') && !document.querySelector('.construct-reference')"),'辨别前隐藏答案和卡名');
  await click('[data-action="creveal"]');
  ok(await cdp.evalExpr("document.querySelectorAll('.construct-reference').length===2"),'不依赖候选可直接核对两张卡');
  await click('[data-action="cjudge"][data-arg="contrast"]');
  ok(await cdp.evalExpr("JSON.parse(localStorage.athena_construct_v1).bySubject.math3.cards.lim01.phase===4"),'混淆后再次辨别');
  await openStage(5);
  await click('[data-action="creveal"]');
  await click('[data-action="cjudge"][data-arg="concept"]');
  ok(await cdp.evalExpr("JSON.parse(localStorage.athena_construct_v1).bySubject.math3.cards.lim01.phase===1"),'概念不清返回样例');
  ok(await cdp.evalExpr("!window.__experienceErrors.length && document.documentElement.scrollWidth<=innerWidth+1"),'手机视口无页面溢出或异常');
  return;
 }
 if (process.argv.includes('--focus-only')) {
  await cdp.send('Page.navigate',{url});await poll("!!document.querySelector('.home-wrap')");
  await click('[data-shell="act"]');await click('.act-tabs .chip:nth-child(2)');await click('.act-section-head .chip');await clickText('＋ 计划任务');
  await cdp.evalExpr("(()=>{const s=document.querySelector('.habit-modal select');s.value='army';s.dispatchEvent(new Event('change',{bubbles:true}))})()");
  await fill('.habit-modal input:not([type])','测试计划节点');await clickText('创建');
  await click('.focus-tree-row[data-level="army"] .focus-tree-menu-trigger');await clickText('＋子级');
  await fill('.habit-modal input:not([type])','测试下级任务');await cdp.evalExpr("document.querySelector('.habit-modal .wrong-input-btns .primary').click()");
  if (!await cdp.evalExpr("!!document.querySelector('.focus-tree-row[data-level=corps]')")) await click('.focus-tree-row[data-level="army"] .focus-tree-fold-level');
  await click('.focus-tree-row[data-level="corps"] .focus-tree-menu-trigger');await key('Escape');await click('.focus-tree-row[data-level="corps"] .focus-tree-menu-trigger');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.focus-tree-menu:not([open]) > .focus-tree-acts')].every(e=>getComputedStyle(e).display==='none')"),'未展开节点的菜单项不会占位或获取焦点');
  await snap('focus-tree-menu-mobile');
  try { await clickText('＋子级'); } catch (error) {
   await snap('focus-menu-blocked');
   console.log('MENU DIAGNOSTICS', await cdp.evalExpr("(()=>{const b=document.querySelector('.focus-tree-row[data-level=corps] .focus-tree-acts button'),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {rect:r.toJSON(),stack:document.elementsFromPoint(x,y).slice(0,8).map(e=>({tag:e.tagName,cls:e.className,z:getComputedStyle(e).zIndex,pos:getComputedStyle(e).position})),ancestors:[b,b.parentElement,b.parentElement.parentElement,b.closest('.focus-tree-row')].map(e=>({cls:e.className,rect:e.getBoundingClientRect().toJSON(),z:getComputedStyle(e).zIndex,pos:getComputedStyle(e).position,overflow:getComputedStyle(e).overflow}))}})()"));
   throw error;
  }
  await fill('.habit-modal input:not([type])','测试任务组');await cdp.evalExpr("document.querySelector('.habit-modal .wrong-input-btns .primary').click()");
  if (!await cdp.evalExpr("!!document.querySelector('.focus-tree-row[data-level=group]')")) await click('.focus-tree-row[data-level="corps"] .focus-tree-fold-level');
  ok(await cdp.evalExpr("['army','corps','group'].every((level,i)=>Number(document.querySelector('.focus-tree-row[data-level='+level+']').dataset.depth)===i)"),'三个编制层级与菜单操作可用');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});
  await click('.focus-tree-row[data-level="group"] .focus-tree-menu-trigger');
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.focus-tree-row[data-level=group] .focus-tree-menu-trigger').getBoundingClientRect().width>=40"),'320 宽三级节点菜单不溢出且触控区足够');
  await cdp.evalExpr("window.confirm=()=>false");await click('.focus-tree-row[data-level="group"] .focus-tree-acts .danger');
  ok(await cdp.evalExpr("!!document.querySelector('.focus-tree-row[data-level=group]')"),'小屏菜单底部操作可点击，取消删除不改变任务');
  await clickText('＋子级');
  ok(await cdp.evalExpr("document.querySelector('.habit-modal').textContent.includes('任务组之下是单元')"),'任务组下级仍遵循专注单元的创建规则');
  await clickText('知道了');
  console.log('FOCUS COMPLETED',checks);return;
 }
 await cdp.send('Page.navigate',{url});await poll("!!document.querySelector('.home-wrap')");
 ok(await cdp.evalExpr("document.documentElement.dataset.ui==='linear'&&!!document.querySelector('.today-workspace')"),'默认地址进入新界面');
 await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
 ok(await cdp.evalExpr('visualViewport.scale>=1.9'),'手机页面支持放大至 200%');
 await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
 await click(LINEAR ? '[data-home-subject="math3"][data-home-task="learn"]' : '[data-home-entry="learn"]');await poll("!!document.querySelector('.learn-wrap .card')");
 if (LINEAR) {
  await key('1');ok(await cdp.evalExpr("document.querySelector('.rating').classList.contains('hidden')&&document.querySelector('.back').classList.contains('hidden')"),'未翻面时数字键不会评分');
  await click('.learn-more-trigger');ok(await cdp.evalExpr("document.querySelector('.learn-more').open&&[...document.querySelectorAll('.learn-more-item')].every(e=>e.getBoundingClientRect().height>=44)"),'手机更多菜单保留卡片操作和足够热区');
  await key('Escape');ok(await cdp.evalExpr("!document.querySelector('.learn-more').open&&document.activeElement.matches('.learn-more-trigger')"),'关闭卡片菜单后焦点回到入口');
 }
 await click('[data-action="reveal"]');
 if (LINEAR) ok(await cdp.evalExpr("!!document.querySelector('.learn-support:not(.hidden)')&&!document.querySelector('.learn-support').open"),'完整答案出现后笔记与关联资料按需展开');
 // 人工注入 iPhone 常见安全区数值，验证布局消费者；不替代真机验证。
 await cdp.evalExpr("document.documentElement.style.setProperty('--safe-inset-top','47px');document.documentElement.style.setProperty('--safe-inset-bottom','34px');document.documentElement.style.setProperty('--safe-inset-left','20px');document.documentElement.style.setProperty('--safe-inset-right','20px')");
 const barsAligned = "(()=>{const d=document.querySelector('.dock').getBoundingClientRect(),r=document.querySelector('.rating').getBoundingClientRect();return Math.abs(d.top-r.bottom)<2&&Math.abs(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dock-h'))-d.height)<2})()";
 await poll(barsAligned);ok(true,'安全区变化后评分栏与导航栏保持相邻');
 ok(await cdp.evalExpr("parseFloat(getComputedStyle(document.querySelector('header')).paddingTop)>=47&&parseFloat(getComputedStyle(document.querySelector('.dock')).paddingBottom)>=34"),'顶栏和底栏避开模拟安全区');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true,screenOrientation:{type:'landscapePrimary',angle:90}});
 await poll("matchMedia('(orientation: landscape) and (pointer: coarse)').matches&&getComputedStyle(document.querySelector('.sidebar')).display==='none'");
 await poll(barsAligned);ok(true,'横屏旋转后评分栏仍与底栏对齐');
 ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.querySelector('.dock')).display==='flex'"),'iPhone 横屏显示移动导航且页面无横向溢出');
 ok(await cdp.evalExpr("(()=>{const buttons=[...document.querySelectorAll('.rating .btn.rate')],a=buttons[0].getBoundingClientRect(),b=buttons.at(-1).getBoundingClientRect();return a.left>=20&&b.right<=innerWidth-20})()"),'横屏评分按钮避开两侧模拟安全区');
 await click('#menuToggle');await sleep(320);
 ok(await cdp.evalExpr("(()=>{const s=getComputedStyle(document.querySelector('.drawer'));return parseFloat(s.paddingLeft)>=20&&parseFloat(s.paddingBottom)>=34})()"),'横屏导航抽屉避开侧面与底部安全区');
 await click('#drawerBackdrop');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenOrientation:{type:'portraitPrimary',angle:0}});
 await poll(barsAligned);ok(true,'恢复竖屏后导航高度重新同步');
 await cdp.evalExpr("['top','right','bottom','left'].forEach(k=>document.documentElement.style.removeProperty('--safe-inset-'+k))");await poll(barsAligned);
 await click('[data-action="rate"][data-arg="2"]');
 if (LINEAR) {
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .hint').textContent.includes('已记录 · 良好')&&!!document.querySelector('[data-action=undo]')&&!!document.querySelector('[data-action=gofront]')"),'评分后显示结果、撤销和下一张');
  await sleep(400);
  const revoked=await cdp.evalExpr("(()=>{const d=JSON.parse(localStorage.getItem('math3_formula_srs_v1'));return d.log.revlogs[d.log.revlogs.length-1]})()");
  ok(!!revoked,'评分后写入日志');
  await click('[data-action="undo"]');await sleep(400);
  ok(await cdp.evalExpr("(()=>{const d=JSON.parse(localStorage.getItem('math3_formula_srs_v1')),e="+JSON.stringify(revoked)+",k=[e.t,e.cid,e.r].join('|');return !d.log.revlogs.some(x=>x.t===e.t&&x.cid===e.cid&&x.r===e.r)&&!!d.log.revlogUndos[k]})()"),'撤销评分移除日志并保存跨设备撤销标记');
  await click('[data-action="reveal"]');await click('[data-action="rate"][data-arg="2"]');
  await sleep(500);await cdp.send('Page.reload');await poll("!!document.querySelector('.home-wrap')");
  await click('[data-home-subject="math3"][data-home-task="learn"]');await poll("!!document.querySelector('[data-action=gofront]')");
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .hint').textContent.includes('已记录')&&document.querySelector('[data-action=gofront]').textContent.includes('下一张')&&!document.querySelector('[data-action=undo]')"),'刷新后恢复已评分状态且不显示失效的撤销');
  await poll("!!document.querySelector('[data-action=gofront]')");await click('[data-action="gofront"]');
  await poll("!!document.querySelector('[data-action=goback]')&&document.querySelectorAll('.stats-track .stat').length>4");
  for (const width of [320,375,390,430]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
   ok(await cdp.evalExpr("(()=>{const t=document.querySelector('.stats-track'),items=[...t.querySelectorAll('.stat')],a=items[0].getBoundingClientRect();return items.length>4&&items.every(e=>Math.abs(e.getBoundingClientRect().top-a.top)<1)&&getComputedStyle(document.querySelector('.stats-scroll-next')).display==='none'})()"),width+' 宽数据标签单行排列且隐藏移动滚动按钮');
   ok(await cdp.evalExpr("[...document.querySelectorAll('.stats-track .stat')].every(e=>{const l=e.querySelector('.stat-label'),v=e.querySelector('.stat-value');return l.scrollWidth<=l.clientWidth+1&&v.scrollWidth<=v.clientWidth+1})"),width+' 宽各页数据标签与数值不截断');
  }
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  ok(await cdp.evalExpr("(()=>{const t=document.querySelector('.stats-track');return t.scrollWidth>t.clientWidth&&t.querySelectorAll('.stat').length>=7})()"),'390 像素可横向查看全部默认数据');
  await openStatsSettings();await poll("!!document.querySelector('#stats-tag-config > .chips .chip')");
  await click('#stats-tag-config > .chips .chip:nth-child(2)');await click('[data-settings-tab="study"]');await click('[data-shell="cards"]');
  await poll("document.querySelectorAll('.stats-track .stat').length===16");
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(100);await snap('stats-first-mobile');
  const cardBefore=await cdp.evalExpr("document.querySelector('.learn-wrap .front').textContent");
  await cdp.evalExpr("(()=>{const t=document.querySelector('.stats-track');t.scrollLeft=t.clientWidth})()");
  await poll("document.querySelector('.stats-track').scrollLeft>0");
  const beforeSwipe = await cdp.evalExpr("document.querySelector('.stats-track').scrollLeft");
  const touch=await cdp.evalExpr("(()=>{const r=document.querySelector('.stats-track').getBoundingClientRect();return {x:r.left+18,y:r.top+r.height/2,dx:Math.min(150,r.width-36)}})()");
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:touch.x,y:touch.y,id:1}]});
  for (const part of [.3,.65,1]) {await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x+touch.dx*part,y:touch.y,id:1}]});await sleep(25);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await poll("document.querySelector('.stats-track').scrollLeft<" + (beforeSwipe - 20));
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .front').textContent")===cardBefore,'真实触摸滑动数据条不会误翻卡');
  await cdp.evalExpr("(()=>{const t=document.querySelector('.stats-track');t.scrollLeft=t.clientWidth;t.focus({preventScroll:true})})()");
  await poll("document.querySelector('.stats-track').scrollLeft>0");const beforeKey = await cdp.evalExpr("document.querySelector('.stats-track').scrollLeft");await key('ArrowLeft');
  await poll("document.querySelector('.stats-track').scrollLeft<" + (beforeKey - 20));
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .front').textContent")===cardBefore,'数据条方向键翻页不会触发卡片快捷键');
  const area=await cdp.evalExpr("(()=>{const r=document.querySelector('.learn-wrap .front').getBoundingClientRect();return {x:r.left+40,y:r.top+25}})()");
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:area.x,y:area.y,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:area.x,y:area.y,id:1},{x:area.x+45,y:area.y+20,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:area.x+85,y:area.y,id:1},{x:area.x+130,y:area.y+20,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{x:area.x+85,y:area.y,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .front').textContent")===cardBefore,'双指手势不会误触发翻卡');
  await openStatsSettings();await poll("!!document.querySelector('#stats-tag-config > .chips .chip')");
  await click('#stats-tag-config > .chips .chip:nth-child(1)');
  await click('#stats-tag-config .badge-config-chips .chip:nth-child(3)');
  await click('[data-settings-tab="study"]');await click('[data-shell="cards"]');
  await poll("document.querySelectorAll('.stats-track .stat').length===3");
  for (const width of [390,436,511]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
   ok(await cdp.evalExpr("(()=>{const a=[...document.querySelectorAll('.stats-track .stat')].map(e=>e.getBoundingClientRect());return a.length===3&&a.every(r=>Math.abs(r.top-a[0].top)<1)})()"),width+' 宽三项数据自动排列为一行');
  }
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true});
  ok(await cdp.evalExpr("(()=>{const a=[...document.querySelectorAll('.stats-track .stat')].map(e=>e.getBoundingClientRect());return a.every(r=>Math.abs(r.top-a[0].top)<1)})()"),'较窄屏幕三项数据仍保持一行');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await openStatsSettings();await click('#stats-tag-config > .chips .chip:nth-child(1)');
  await poll("!!localStorage.getItem('athena_appearance_v1')");
  await click('[data-settings-tab="study"]');await click('[data-shell="cards"]');
  await poll("document.querySelectorAll('.stats-track .stat').length===2");
  ok(await cdp.evalExpr("(()=>{const t=document.querySelector('.stats-track');return t.scrollWidth<=t.clientWidth+1})()"),'精简数据条无需横向滚动');
  ok(await cdp.evalExpr("document.querySelector('.stats-bar').getBoundingClientRect().height<=60"),'精简数据条收起空白行');
  const shortTrack=await cdp.evalExpr("(()=>{const r=document.querySelector('.stats-track').getBoundingClientRect();return {x:r.left+18,y:r.top+r.height/2,dx:Math.min(120,r.width-36)}})()");
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:shortTrack.x,y:shortTrack.y,id:3}]});
  for (const part of [.4,.7,1]) {await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:shortTrack.x+shortTrack.dx*part,y:shortTrack.y,id:3}]});await sleep(25);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .front').textContent")===cardBefore,'精简数据条上的滑动不会误翻卡');
  await openStatsSettings();await poll("!!document.querySelector('#stats-tag-config > .chips .chip')");
  await click('#stats-tag-config > .chips .chip:nth-child(2)');await click('[data-settings-tab="study"]');await click('[data-shell="cards"]');
  await poll("!!document.querySelector('[data-action=goback]')");
  await cdp.evalExpr("document.querySelector('[data-action=goback]').focus()");await key('Enter');
  await poll("!!document.querySelector('[data-action=gofront]')");
  ok(await cdp.evalExpr("document.querySelector('.learn-wrap .front').textContent")!==cardBefore,'按钮聚焦时回车执行按钮本身');
  await click('[data-action="gofront"]');
 }

 await click('[data-action="nav"][data-arg="bank"]');await poll("!!document.querySelector('[data-action=bankAddWrong][data-arg=m3-2026-1]')");
 if (LINEAR) {
  const listOptions = await cdp.evalExpr("[...document.querySelectorAll('[data-bank-id=\"m3-2026-1\"] .bank-options-preview .bank-option-text')].map(e=>e.getAttribute('data-tex'))");
  ok(listOptions.length===4&&await cdp.evalExpr("!document.querySelector('[data-bank-id=\"m3-2026-1\"] .bank-options-preview .is-answer')&&!document.querySelector('[data-bank-id=\"m3-2026-1\"] [data-answer-letter]')"),'题库列表显示四个选项但不提前标记答案');
  for (const width of [320,375,390,430]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
   ok(await cdp.evalExpr("(()=>{const f=[...document.querySelectorAll('.bank-filter')],a=f[0].getBoundingClientRect(),b=f[1].getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&Math.abs(a.top-b.top)<1&&f.every(x=>x.querySelector('.bank-select').getBoundingClientRect().height>=44)})()"),width+' 宽题库双列筛选可见且热区足够');
  }
  for (const height of [568,320]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height,deviceScaleFactor:1,mobile:true});
   for (const key of ['type','tag','star','year','frequency']) {
    await click('[data-bank-facet="'+key+'"]');
    ok(await cdp.evalExpr(`(()=>{const m=document.querySelector('[data-bank-menu="${key}"]'),r=m.getBoundingClientRect(),dock=document.querySelector('.dock').getBoundingClientRect(),nav=document.querySelector('.subnav').getBoundingClientRect();return m.classList.contains('is-open')&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=nav.bottom-1&&r.bottom<=dock.top+1})()`),'320×'+height+' '+key+' 筛选菜单避开导航且可滚动');
    await click('[data-bank-facet="'+key+'"]');
   }
  }
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});
  await click('[data-bank-facet="type"]');await click('[data-bank-menu="type"] [role="option"]:nth-child(2)');
  ok(await cdp.evalExpr("document.querySelector('[data-bank-facet=type]').getAttribute('data-arg')!=='type=all'"),'实际选择题型筛选生效');
  await click('[data-action="bankSort"][data-arg="star"]');ok(await cdp.evalExpr("document.querySelector('[data-action=bankSort][data-arg=star]').getAttribute('aria-pressed')==='true'"),'题库排序可切换且标明选中状态');
  await click('[data-action="bankSort"][data-arg="frequency"]');ok(await cdp.evalExpr("document.querySelector('[data-action=bankSort][data-arg=frequency]').getAttribute('aria-pressed')==='true'"),'题库可按出现频率排序');
  await click('[data-bank-facet="frequency"]');
  const frequencyThreshold=await cdp.evalExpr("document.querySelector('[data-bank-menu=frequency] [role=option]:nth-child(3)').getAttribute('data-value')");
  await click('[data-bank-menu="frequency"] [role="option"]:nth-child(3)');
  ok(await cdp.evalExpr("document.querySelector('[data-bank-facet=frequency]').getAttribute('data-arg')")==='frequency='+frequencyThreshold,'题库可按出现频率星级筛选');
  await click('[data-action="bankReset"]');
  ok(await cdp.evalExpr("document.querySelector('[data-bank-facet=type]').getAttribute('data-arg')==='type=all'"),'重置后筛选恢复');
  await cdp.evalExpr("document.body.classList.add('immersive');document.querySelector('[data-bank-facet=type]').focus()");await key('ArrowDown');
  ok(await cdp.evalExpr("document.querySelector('[data-bank-facet=type]').getAttribute('aria-expanded')==='true'&&document.activeElement.getAttribute('role')==='option'"),'方向键可打开筛选并进入选项');
  await key('ArrowDown');ok(await cdp.evalExpr("document.activeElement.getAttribute('aria-selected')==='false'"),'方向键可切换筛选选项');
  await key('Escape');ok(await cdp.evalExpr("document.activeElement.matches('[data-bank-facet=type]')&&document.activeElement.getAttribute('aria-expanded')==='false'"),'Escape 关闭筛选并返回焦点');
  ok(await cdp.evalExpr("document.body.classList.contains('immersive')"),'关闭筛选菜单不会退出沉浸模式');
  await cdp.evalExpr("document.body.classList.remove('immersive')");
  await key('ArrowDown');await key('ArrowDown');await key('Enter');
  await poll("document.querySelector('[data-bank-facet=type]').getAttribute('data-arg')!=='type=all'");
  ok(await cdp.evalExpr("document.activeElement.matches('[data-bank-facet=type]')"),'键盘选择后焦点返回筛选按钮');
  await click('[data-action="bankReset"]');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true,screenOrientation:{type:'landscapePrimary',angle:90}});
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.querySelector('.dock')).display==='flex'"),'横屏题库保留移动导航且无溢出');
  await click('[data-bank-facet="year"]');
  ok(await cdp.evalExpr("(()=>{const r=document.querySelector('[data-bank-menu=year]').getBoundingClientRect(),n=document.querySelector('.subnav').getBoundingClientRect(),d=document.querySelector('.dock').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=n.bottom-1&&r.bottom<=d.top+1})()"),'横屏题库筛选菜单避开导航');
  await click('[data-bank-facet="year"]');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false,screenOrientation:{type:'landscapePrimary',angle:90}});
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(120);await snap('bank-desktop');
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.bank-filters').getBoundingClientRect().width>600"),'桌面题库筛选与列表布局可用');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.bank-list .bank-stem')].every(e=>e.scrollHeight<=e.clientHeight+1)"),'桌面题库列表公式纵向不裁切');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenOrientation:{type:'portraitPrimary',angle:0}});
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(100);await snap('bank-mobile');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.bank-list .bank-stem')].every(e=>e.scrollHeight<=e.clientHeight+1)"),'手机题库列表公式纵向不裁切');
  ok(await cdp.evalExpr(contrast('.bank-select'))>=4.5,'浅色题库筛选文字对比度达 4.5:1');
  await cdp.evalExpr("document.querySelector('.bank-item:nth-child(15) [data-action=bankOpen]').scrollIntoView({behavior:'instant',block:'center'})");await sleep(150);
  const bankScroll = await cdp.evalExpr('window.scrollY');
  await cdp.evalExpr("document.querySelector('.bank-item:nth-child(15) [data-action=bankOpen]').click()");await poll("!!document.querySelector('.bank-detail-body')");
  await cdp.evalExpr("document.querySelector('[data-action=bankBack]').click()");await poll("!!document.querySelector('.bank-item:nth-child(15)')");await sleep(200);
  ok(Math.abs((await cdp.evalExpr('window.scrollY'))-bankScroll)<5,'返回题库时恢复原列表滚动位置');
  await click('[data-action="bankOpen"][data-arg="m3-2026-1"]');await poll("!!document.querySelector('.bank-detail-body')");
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&!!document.querySelector('.bank-stem-detail')"),'手机题目详情正常显示');
  ok(JSON.stringify(await cdp.evalExpr("[...document.querySelectorAll('.bank-detail-body .bank-option-text')].map(e=>e.getAttribute('data-tex'))"))===JSON.stringify(listOptions)&&await cdp.evalExpr("document.querySelectorAll('.bank-detail-body .is-answer').length===1"),'列表选项与详情一致，正确答案只在详情标记');
  await click('[data-action="bankBack"]');await poll("!!document.querySelector('[data-action=bankAddWrong][data-arg=m3-2026-1]')");
  await click('[data-action="bankOpen"][data-arg="m3-2013-18"]');await poll("!!document.querySelector('.bank-answer')");
  ok(await cdp.evalExpr("(()=>{const a=document.querySelector('.bank-answer'),labels=[...a.querySelectorAll('.bank-answer-part-label')].map(e=>e.textContent);return labels.join(',')==='（1）,（2）,（3）'&&a.querySelectorAll('.katex').length>0&&!a.querySelector('.katex-error')})()"),'真实真题的三问编号和公式在手机完整显示');
  await click('[data-action="bankBack"]');await poll("!!document.querySelector('[data-action=bankAddWrong][data-arg=m3-2026-1]')");
 }
 await click('[data-action="bankAddWrong"][data-arg="m3-2026-1"]');await click('[data-shell="wrong"]');await poll("!!document.querySelector('[data-action=nav][data-arg=wrongQuiz]')");
 if (LINEAR) {
  await click('[data-action="nav"][data-arg="wrongBrowse"]');await poll("!!document.querySelector('.wrong-list .browse-item-head')");
  await click('.wrong-list .browse-item-head');ok(await cdp.evalExpr("!!document.querySelector('.wrong-list .browse-body .browse-a')"),'错题浏览可展开解析');
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(100);await snap('wrong-browse-mobile');
  ok(await cdp.evalExpr('document.documentElement.scrollWidth<=innerWidth'),'错题浏览在手机无横向溢出');
  await click('[data-action="nav"][data-arg="wrongStats"]');ok(await cdp.evalExpr("!!document.querySelector('.wrong-stats-view .stat-overview')&&document.documentElement.scrollWidth<=innerWidth"),'错题统计可查看且手机无横向溢出');
 }
 await click('[data-action="nav"][data-arg="wrongQuiz"]');await poll("!!document.querySelector('[data-action=qstart]')");await click('[data-action="qstart"]');await poll("document.querySelectorAll('.quiz-wrap .wrong-options .bank-option').length===4");
 ok(await cdp.evalExpr("!document.querySelector('.quiz-wrap .wrong-options .is-answer')"),'错题自测翻面前未泄露答案');await click('[data-action="qreveal"]');ok(await cdp.evalExpr("!!document.querySelector('.quiz-wrap .wrong-options .is-answer')"),'错题自测翻面后显示完整答案');
 await click('[data-shell="act"]');await poll("!!document.querySelector('#app')");
 await click('[data-action="nav"][data-arg="actPlan"]');await clickText('开始 WOOP');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});
 ok(await cdp.evalExpr("parseFloat(getComputedStyle(document.querySelector('.woop-modal textarea')).fontSize)>=16"),'手机输入框字号至少 16px');
 ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.map-modal-card').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth})()"),'小屏计划弹窗完整落在可视区域');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true,screenOrientation:{type:'landscapePrimary',angle:90}});
 ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.map-modal-card').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth})()"),'横屏计划弹窗可滚动且未越出视口');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenOrientation:{type:'portraitPrimary',angle:0}});
 if (LINEAR) {
  await cdp.evalExpr("(()=>{const v=visualViewport;document.querySelector('.woop-modal textarea').focus({preventScroll:true});Object.defineProperty(v,'height',{configurable:true,value:320});Object.defineProperty(v,'offsetTop',{configurable:true,value:20});v.dispatchEvent(new Event('resize'))})()");
  await sleep(120);
  ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.woop-modal').getBoundingClientRect();return r.top>=19&&r.bottom<=341})()"),'模拟软键盘缩小可视区域时弹窗保持可见');
  await fill('.woop-modal textarea','每天学习数学');
  await cdp.evalExpr("[...document.querySelectorAll('.woop-modal button')].find(b=>b.textContent.trim()==='下一步').focus({preventScroll:true})");
  await sleep(80);ok(await cdp.evalExpr("document.documentElement.hasAttribute('data-modal-viewport')"),'输入框失焦、键盘未收起时弹窗不跳动');
  await clickText('下一步');
  ok(await cdp.evalExpr("document.querySelector('.woop-modal h3').textContent.includes('结果')"),'缩小的可视区域中可以实际点击下一步');
  await cdp.evalExpr("(()=>{const v=visualViewport;delete v.height;delete v.offsetTop;v.dispatchEvent(new Event('resize'));document.activeElement.blur()})()");
  await sleep(120);
  ok(await cdp.evalExpr("!document.documentElement.hasAttribute('data-modal-viewport')"),'模拟键盘收起后恢复弹窗定位');
  await fill('.woop-modal textarea','能够稳定完成每日学习');
 } else await fill('.woop-modal textarea','每天学习数学');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:320,deviceScaleFactor:1,mobile:true});
 ok(await cdp.evalExpr("(()=>{const e=document.querySelector('.map-modal-card'),r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&e.scrollHeight>e.clientHeight})()"),'短视口中弹窗内部可滚动');
 await clickText('下一步');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 if (!LINEAR) { await fill('.woop-modal textarea','能够稳定完成每日学习');await clickText('下一步'); }
 await fill('.woop-modal textarea','因为我容易被手机吸引');await clickText('下一步：计划');
 await fill('.woop-modal textarea:nth-of-type(1)','晚上八点坐在书桌前');await fill('.woop-modal textarea:nth-of-type(2)','打开应用学习一张卡片');await clickText('保存 WOOP');
 ok(await cdp.evalExpr("!document.querySelector('.woop-modal')&&document.querySelector('#app').textContent.includes('每天学习数学')"),'WOOP 保存并显示');
 await click('[data-action="nav"][data-arg="actHabit"]');
 await clickText('＋ 入树');await fill('.habit-modal input[type="text"]','睡前阅读十分钟');await clickText('保存');
 ok(await cdp.evalExpr("!document.querySelector('.habit-modal')&&document.querySelector('#app').textContent.includes('睡前阅读十分钟')"),'习惯入树并显示');
 await clickText('已完成');ok(await cdp.evalExpr("document.querySelector('#app').textContent.includes('已完成')"),'习惯完成状态可设置');
 await click('[data-action="nav"][data-arg="actFocus"]');await clickText('＋ 新链');await clickText('创建主链');
 await clickText('就座…');await fill('.map-modal input','整理线性代数笔记');await clickText('就座');
 ok(await cdp.evalExpr("document.querySelector('#app').textContent.includes('专注中')||!!document.querySelector('.focus-reminder')"),'专注链启动并显示状态');
 ok(await cdp.evalExpr("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--focus-reminder-space'))>0"),'专注提醒在移动端为内容预留空间');
 if (LINEAR) {
  ok(await cdp.evalExpr("!!document.querySelector('.focus-timer-ring #focusClock')&&!!document.querySelector('.focus-more:not([open])')"),'专注计时环和收起的更多操作可见');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.focus-reminder-fold,.focus-reminder-close')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})"),'手机专注提醒操作触控区至少 44 像素');
  await click('.focus-reminder-fold');
  ok(await cdp.evalExpr("document.querySelector('.focus-reminder').classList.contains('is-collapsed')&&getComputedStyle(document.querySelector('.focus-reminder-clock')).display!=='none'&&getComputedStyle(document.querySelector('.focus-reminder-meta')).display==='none'"),'收起专注提醒后保留状态和倒计时');
  await click('.focus-reminder-fold');
  const progress = await cdp.evalExpr("parseFloat(document.querySelector('.focus-timer-ring').style.getPropertyValue('--focus-progress'))");
  await sleep(1200);ok(await cdp.evalExpr("parseFloat(document.querySelector('.focus-timer-ring').style.getPropertyValue('--focus-progress'))")>progress,'计时环随实际时间更新');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await cdp.evalExpr('window.scrollTo(0,0)');await sleep(160);
  ok(await cdp.evalExpr("document.querySelector('.focus-reminder').getBoundingClientRect().left>=document.querySelector('.sidebar').getBoundingClientRect().right"),'旋转后专注提醒即时避开桌面侧栏');
  await snap('focus-desktop');
 }
 for(const width of [320,390,430,744]){await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});ok(await cdp.evalExpr('document.documentElement.scrollWidth<=innerWidth'),width+' 宽专注页面无横向溢出')}
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await click('#menuToggle');await sleep(320);await click('[data-action="nav"][data-arg="settings"]');ok(await cdp.evalExpr("document.querySelector('#drawer').hasAttribute('inert')"),'关闭侧边菜单后立即停止拦截点击');
 if (LINEAR) {
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(100);await snap('settings-mobile');
  ok(await cdp.evalExpr("document.querySelectorAll('.settings-tabs [aria-pressed=true]').length===1&&document.querySelector('[data-settings-tab=study]').getAttribute('aria-pressed')==='true'"),'设置分类标明当前选中项');
  for (const width of [320,390,430]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
   ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.settings-tabs .chip')].every(e=>e.getBoundingClientRect().height>=44)"),width+' 宽设置分类无溢出且热区足够');
  }
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  for (const tab of ['act','about']) {
   await click('[data-settings-tab="'+tab+'"]');ok(await cdp.evalExpr(`document.querySelector('[data-settings-tab="${tab}"]').getAttribute('aria-pressed')==='true'`),'设置 '+tab+' 分类可切换');
   if (tab==='act') ok(await cdp.evalExpr("[...document.querySelectorAll('.settings-wrap .context-help-trigger')].filter(x=>x.getAttribute('aria-label').includes('习惯树')).length>=2"),'习惯强化与失败扣减通过问号解释');
  }
  await click('[data-settings-tab="data"]');ok(await cdp.evalExpr("document.querySelector('[data-settings-tab=data]').getAttribute('aria-pressed')==='true'&&!!document.querySelector('[data-action=importdevice]')"),'数据与同步分类和备份入口可用');
  ok(await cdp.evalExpr("(()=>{const b=[...document.querySelectorAll('.settings-wrap button')].find(x=>x.textContent==='完全上传');return !!b?.parentElement.querySelector('.context-help')&&!document.querySelector('.settings-wrap').innerText.includes('为单向全覆盖（跳过合并）')})()"),'覆盖同步说明通过问号提供');
  await click('[data-settings-tab="appearance"]');
 } else await clickText('界面与外观');
 await poll("!!document.querySelector('#stats-tag-config > .chips .chip:nth-child(2)')");
 await click('#stats-tag-config > .chips .chip:nth-child(2)');
 await click('[data-shell="cards"]');await poll("!!document.querySelector('.stats-track')");
 ok(await cdp.evalExpr("document.querySelectorAll('.stats-track .stat').length===16"),'全部 16 项数据标签可展示');
 ok(await cdp.evalExpr("[...document.querySelectorAll('.stats-track .stat')].every(x=>x.title&&x.getAttribute('aria-label')===x.title)"),'全部数据项保留完整说明');
 if (LINEAR) {
  for (const width of [320,390,430]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
   ok(await cdp.evalExpr("[...document.querySelectorAll('.stats-track .stat')].every(e=>{const l=e.querySelector('.stat-label'),v=e.querySelector('.stat-value');return l.scrollWidth<=l.clientWidth+1&&v.scrollWidth<=v.clientWidth+1})"),width+' 宽全部 16 项数据名称与数值不截断');
  }
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 }
 for (const width of [800,1440]) {
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false});
  await poll("!document.querySelector('.stats-scroll-next').hidden&&parseFloat(getComputedStyle(document.querySelector('#app')).paddingTop)>28");
  await cdp.evalExpr("document.querySelector('.stats-track').scrollLeft=0;window.scrollTo(0,0)");
  ok(await cdp.evalExpr("(()=>{const s=document.querySelector('.stats-bar').getBoundingClientRect(),r=document.querySelector('.focus-reminder').getBoundingClientRect();return s.top>=r.bottom})()"),width+' 宽桌面专注提醒不遮挡数据条');
  await click('.stats-scroll-next');await poll("document.querySelector('.stats-track').scrollLeft>0");ok(true,width+' 宽桌面有专注提醒时仍可点击滚动按钮');
 }
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await click('.focus-reminder-close');ok(await cdp.evalExpr("!document.querySelector('.focus-reminder')&&parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--focus-reminder-space'))===0"),'隐藏专注提醒后恢复内容空间');
 await click('#themeToggle');ok(await cdp.evalExpr("document.documentElement.getAttribute('data-theme')==='dark'"),'深色主题可切换');
 ok(await cdp.evalExpr("document.querySelector('meta[name=theme-color]').content==="+JSON.stringify(LINEAR ? '#191B21' : '#191D26')+"&&getComputedStyle(document.documentElement).colorScheme==='dark'"),'系统控件与浏览器主题色跟随深色模式');
 await click('#menuToggle');await sleep(320);await click('#drawer [data-action="nav"][data-arg="statistics"]');ok(await cdp.evalExpr("!!document.querySelector('#menuToggle.is-current[aria-current=page]')&&!document.querySelector('[data-dock-more]')"),'统计页由顶部菜单标记，底栏没有重复入口');
 if (LINEAR) {
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(100);await snap('statistics-dark-mobile');
  for (const width of [320,390,430]) {await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});ok(await cdp.evalExpr('document.documentElement.scrollWidth<=innerWidth'),width+' 宽统计页无横向溢出');}
  ok(await cdp.evalExpr("(()=>{const charts=[...document.querySelectorAll('.stats-view .chart-card')];return charts.length>0&&charts.every(c=>!!c.querySelector('.chart-title')&&!!c.querySelector('.chart-range'))})()"),'趋势图显示指标名称与实际记录范围');
  await click('[data-report-period="week"]');ok(await cdp.evalExpr("document.querySelector('[data-report-period=week]').getAttribute('aria-pressed')==='true'"),'统计周期切换可用并标明选中状态');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 }
 if (LINEAR) {
  await click('#menuToggle');await sleep(320);await click('#drawer [data-action="nav"][data-arg="settings"]');
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(220);await snap('settings-dark-mobile');
  ok(await cdp.evalExpr("document.documentElement.getAttribute('data-theme')==='dark'&&document.documentElement.scrollWidth<=innerWidth&&!!document.querySelector('.settings-tabs .chip.active')"),'深色设置页可用且无横向溢出');
  ok(await cdp.evalExpr(contrast('.settings-tabs .chip.active'))>=4.5,'深色设置选中项文字对比度达 4.5:1');
 }
 if (LINEAR) {
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1447,height:937,deviceScaleFactor:1,mobile:false});
  await click('[data-shell="cards"]');await poll("!!document.querySelector('.knowledge-card-view')");
  ok(await cdp.evalExpr("document.querySelector('.knowledge-card-view').getBoundingClientRect().width>760"),'宽屏学习阅读区充分利用空间');
  await click('#subnav [data-arg="help"]');await poll("!!document.querySelector('.subject-guide-grid')");
  ok(await cdp.evalExpr("document.querySelector('.help-wrap h2').textContent.includes('考研数学三')&&document.querySelectorAll('.subject-guide-section').length>=6"),'数学向导包含科目专属的起步、路径和资源');
  await click('#subjectCurrent');await click('#subjectMenu [data-sid="py"]');
  await poll("document.querySelector('.help-wrap h2')?.textContent.includes('Python')");
  ok(await cdp.evalExpr("document.querySelector('.subject-guide-grid').textContent.includes('Python')&&!document.querySelector('.help-wrap h2').textContent.includes('数学')"),'切换学科后留在向导并更新资料');
  await click('[data-shell="stats"]');await poll("!!document.querySelector('.stats-view')");
  ok(await cdp.evalExpr("document.querySelectorAll('.path-overview .study-key>div').length===4"),'提取路径显示四种互斥状态');
  ok(await cdp.evalExpr("document.querySelectorAll('[role=tablist] [role=tab]').length===5&&document.querySelectorAll('.stats-section:not([hidden])').length===1"),'统计分五个栏目且一次只显示当前模块');
  ok(await cdp.evalExpr("document.querySelector('.path-overview').textContent.includes('Python')&&!document.querySelector('.path-overview').textContent.includes('考研数学三')"),'统计路径仅显示当前学科');
  await click('#subjectCurrent');await click('#subjectMenu [data-sid="js"]');
  await poll("document.querySelector('.path-overview')?.textContent.includes('JavaScript')");
  ok(await cdp.evalExpr("!document.querySelector('.path-overview').textContent.includes('Python')"),'统计页切科后保持当前栏目并只显示新学科数据');
  await click('[data-stat-tab="forecast"]');
  ok(await cdp.evalExpr("document.querySelector('#stats-section-forecast:not([hidden])')&&document.querySelector('[data-stat-tab=forecast]').getAttribute('aria-selected')==='true'"),'统计栏目可切换并标记选中状态');
  await key('ArrowRight');
  ok(await cdp.evalExpr("document.querySelector('#stats-section-trend:not([hidden])')&&document.activeElement.matches('[data-stat-tab=trend]')"),'统计栏目支持方向键');
  await click('[data-stat-tab="overview"]');await click('.path-overview .context-help-trigger');
  ok(await cdp.evalExpr("(()=>{const e=document.querySelector('.path-overview .context-help-trigger'),r=e.getBoundingClientRect(),p=getComputedStyle(e,'::before');return r.width<=24&&r.height<=24&&r.width-parseFloat(p.left)-parseFloat(p.right)>=44&&r.height-parseFloat(p.top)-parseFloat(p.bottom)>=44})()"),'问号视觉尺寸紧凑并保留 44 像素触控区');
  ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.path-overview .context-help[open] .context-help-popover').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()"),'问号简述显示在可视范围内');
  await click('.path-overview .context-help-more');await poll("!!document.querySelector('.app-help-detail')");
  ok(await cdp.evalExpr("document.querySelector('.app-help-detail h3').textContent.includes('学习路径')"),'更多进入对应的帮助条目');
  await cdp.evalExpr("(()=>{const e=document.querySelector('.app-help-search');e.value='期望保留率';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
  ok(await cdp.evalExpr("document.querySelector('.app-help-detail h3').textContent.includes('学习偏好')"),'帮助可检索独立保存的设置说明');
  await cdp.evalExpr("(()=>{const e=document.querySelector('.app-help-search');e.value='__athena_no_result__';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
  await poll("document.querySelector('.app-help-empty img')?.complete&&document.querySelector('.app-help-empty img').naturalWidth>0");
  ok(await cdp.evalExpr("document.querySelector('.app-help-directory').disabled&&document.querySelector('.app-help-empty').textContent.includes('没有匹配')"),'帮助检索无结果时显示空状态并禁用目录');
  await click('[data-shell="principle"]');await poll("!!document.querySelector('.kb-wrap')");
  ok(await cdp.evalExpr("!document.querySelector('.kb-side').textContent.includes('学习会话：三条队列')&&window.ATHENA_HELP.topics.some(t=>t.id==='m-learn')"),'原理页与应用使用帮助分离');
  await click('[data-shell="act"]');await click('#subnav [data-arg="actHelp"]');
  ok(await cdp.evalExpr("document.querySelector('.app-help-detail h3').textContent.includes('行动模块')&&document.querySelector('.app-help-supplement')"),'行动帮助进入统一导航并保留详细步骤');
  await click('[data-shell="act"]');
  await click('#subjectCurrent');await click('#subjectMenu [data-sid="py"]');
  await poll("!!document.querySelector('.act-wrap')&&document.querySelector('#subjectCurrent').textContent.includes('Python')");
  ok(await cdp.evalExpr("!!document.querySelector('.act-wrap')&&!document.querySelector('.knowledge-card-view')"),'行动页面切科后仍留在行动');
  ok(await cdp.evalExpr("getComputedStyle(document.querySelector('.act-tabs')).backgroundColor==='rgba(0, 0, 0, 0)'"),'专注链二级标签没有外层灰框');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:511,height:949,deviceScaleFactor:1,mobile:true});
  await click('.act-tabs .chip:nth-child(2)');await poll("!!document.querySelector('.focus-tree')");
  ok(await cdp.evalExpr("(()=>{const a=document.querySelector('.act-wrap').getBoundingClientRect(),t=document.querySelector('.focus-tree').getBoundingClientRect();return a.width>innerWidth*.85&&t.width>a.width*.9&&!!document.querySelector('.focus-tree-summary')})()"),'511 宽状态树填满可用区域并显示真实摘要');
  await poll("document.querySelector('.focus-tree-illustration')?.complete&&document.querySelector('.focus-tree-illustration').naturalWidth>0");
  await cdp.evalExpr('window.scrollTo(0,0)');await snap('focus-tree-dark-mobile');
  if(await cdp.evalExpr("document.documentElement.getAttribute('data-theme')==='dark'")) await click('#themeToggle');
  await cdp.evalExpr('window.scrollTo(0,0)');await sleep(180);await snap('focus-tree-mobile');
  await click('.act-section-head .chip');await clickText('＋ 计划任务');
  await cdp.evalExpr("(()=>{const s=document.querySelector('.habit-modal select');s.value='army';s.dispatchEvent(new Event('change',{bubbles:true}))})()");
  await fill('.habit-modal input:not([type])','测试计划节点');await clickText('创建');
  await poll("document.querySelector('.focus-tree-row[data-kind=org]')?.textContent.includes('测试计划节点')");
  ok(await cdp.evalExpr("document.querySelector('.focus-tree-summary-item:nth-child(3) strong').textContent==='1'&&!document.querySelector('.focus-tree-empty')"),'创建计划后状态树更新真实计数并显示节点');
  ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.focus-tree-row[data-kind=org]');return r.dataset.level==='army'&&r.querySelector('.focus-tree-caption').textContent.includes('0 个下级')&&!r.querySelector('.focus-tree-menu').open})()"),'状态树展示节点层级与真实下级数量，操作默认收起');
  await click('.focus-tree-row[data-kind="org"] .focus-tree-menu-trigger');
  ok(await cdp.evalExpr("document.querySelector('.focus-tree-menu').open&&!![...document.querySelectorAll('.focus-tree-menu button')].find(b=>b.textContent==='＋子级')"),'节点菜单可打开并保留添加子级操作');
  await clickText('＋子级');await fill('.habit-modal input:not([type])','测试下级任务');
  await cdp.evalExpr("document.querySelector('.habit-modal .wrong-input-btns .primary').click()");
  await poll("document.querySelector('.focus-tree-row[data-kind=org] .focus-tree-caption')?.textContent.includes('1 个下级')");
  if (!await cdp.evalExpr("!!document.querySelector('.focus-tree-row[data-level=corps]')")) await click('.focus-tree-row[data-level="army"] .focus-tree-fold-level');
  await poll("!!document.querySelector('.focus-tree-row[data-level=corps]')");
  ok(await cdp.evalExpr("(()=>{const p=document.querySelector('.focus-tree-row[data-level=army]'),c=document.querySelector('.focus-tree-row[data-level=corps]');return p.dataset.depth==='0'&&c.dataset.depth==='1'&&c.querySelector('.focus-tree-label').textContent.includes('测试下级任务')&&c.querySelector('.focus-tree-guide').textContent.length>p.querySelector('.focus-tree-guide').textContent.length})()"),'添加子级后树形引导和层级关系正确');
  await click('.focus-tree-row[data-level="corps"] .focus-tree-menu-trigger');await key('Escape');
  ok(await cdp.evalExpr("!document.querySelector('.focus-tree-row[data-level=corps] .focus-tree-menu').open&&document.activeElement.matches('.focus-tree-row[data-level=corps] .focus-tree-menu-trigger')"),'键盘关闭节点菜单后焦点返回入口');
  await click('.focus-tree-row[data-level="corps"] .focus-tree-menu-trigger');await clickText('＋子级');
  await fill('.habit-modal input:not([type])','测试任务组');await cdp.evalExpr("document.querySelector('.habit-modal .wrong-input-btns .primary').click()");
  await poll("document.querySelector('.focus-tree-row[data-level=corps] .focus-tree-caption')?.textContent.includes('1 个下级')");
  if (!await cdp.evalExpr("!!document.querySelector('.focus-tree-row[data-level=group]')")) await click('.focus-tree-row[data-level="corps"] .focus-tree-fold-level');
  await poll("!!document.querySelector('.focus-tree-row[data-level=group]')");
  ok(await cdp.evalExpr("(()=>{const rows=['army','corps','group'].map(l=>document.querySelector('.focus-tree-row[data-level='+l+']'));return rows.every((r,i)=>Number(r.dataset.depth)===i)&&rows[2].querySelector('.focus-tree-label').textContent.includes('测试任务组')})()"),'集团、群、组按真实三级关系显示');
  await click('.focus-tree-row[data-kind="org"] .focus-tree-label');
  ok(await cdp.evalExpr("document.querySelector('.focus-tree-row[data-kind=org]').getAttribute('aria-expanded')==='true'&&!!document.querySelector('.focus-tree-expand-panel')"),'状态树节点可触摸展开详情');
  await cdp.evalExpr("document.querySelector('.focus-tree-row[data-kind=org]').focus()");await key('Enter');
  ok(await cdp.evalExpr("document.querySelector('.focus-tree-row[data-kind=org]').getAttribute('aria-expanded')==='false'"),'状态树节点可用键盘收起');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth"),'320 宽状态树有计划节点时不横向溢出');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:511,height:949,deviceScaleFactor:1,mobile:true});
  await cdp.evalExpr('window.scrollTo(0,0)');await snap('focus-tree-populated-mobile');
  await click('.act-tabs .chip:nth-child(4)');await poll("!!document.querySelector('.focus-trend-grid')");
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=innerWidth&&document.querySelectorAll('.focus-trend-grid .focus-trend').length===2"),'511 宽专注统计不溢出且保留两张趋势图');
  await cdp.evalExpr('window.scrollTo(0,0)');await snap('focus-stats-mobile');
  await click('.act-tabs .chip:nth-child(3)');
  ok(await cdp.evalExpr("!!document.querySelector('.act-section-head .context-help')&&!document.querySelector('.act-wrap').innerText.includes('计划任务过截止日期仍未转正')"),'归档规则通过就近帮助说明');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1447,height:937,deviceScaleFactor:1,mobile:false});
  await click('[data-shell="cards"]');await poll("!!document.querySelector('.knowledge-card-view')");
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:436,height:937,deviceScaleFactor:1,mobile:true});
  await sleep(200);await cdp.evalExpr('window.scrollTo(0,document.documentElement.scrollHeight)');await sleep(250);
  ok(await cdp.evalExpr("(()=>{const f=document.querySelector('.app-version').getBoundingClientRect(),c=document.querySelector('.knowledge-card-view .controls:not(.hidden)').getBoundingClientRect();return f.bottom<=c.top+1})()"),'手机版本号位于固定翻面按钮上方');
  await click('[data-action="reveal"]');await click('.learn-support > summary');
  ok(await cdp.evalExpr("!!document.querySelector('.memory-metrics .memory-metric')&&!document.querySelector('.revlog-box').open&&!document.querySelector('.revlog-box').textContent.includes('v1.')"),'记忆数据可视化，评分记录默认折叠且不显示旧版本');
  await cdp.evalExpr('window.scrollTo(0,document.documentElement.scrollHeight)');await sleep(250);
  ok(await cdp.evalExpr("(()=>{const f=document.querySelector('.app-version').getBoundingClientRect(),r=document.querySelector('.knowledge-card-view .rating:not(.hidden)').getBoundingClientRect();return f.bottom<=r.top+1})()"),'评分时版本号不被底部操作栏遮挡');
  for (const width of [320,390,436,768,1024]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:937,deviceScaleFactor:1,mobile:width<768});
   ok(await cdp.evalExpr('document.documentElement.scrollWidth<=innerWidth'),width+' 宽学习页无横向溢出');
  }
 }
 const errors=await cdp.evalExpr('window.__experienceErrors');ok(errors.length===0,'无未处理的页面错误：'+errors.join('；'));
 if (LINEAR) {
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await click('#subjectCurrent');await click('#subjectMenu [data-sid="math3"]');
  await poll("document.querySelector('#subjectCurrent').textContent.includes('数三')");
  await cdp.send('Network.enable');await cdp.send('Network.setBypassServiceWorker',{bypass:true});await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  server.blockBank = true;
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await cdp.send('Page.navigate',{url});await poll("!!document.querySelector('.home-wrap')");
  await click('[data-shell="cards"]');await click('[data-action="nav"][data-arg="bank"]');
  await poll("!!document.querySelector('.bank-load-error [data-action=bankRetry]')");
  ok(await cdp.evalExpr("document.querySelector('.bank-load-error').textContent.includes('加载失败')"),'题库加载失败与没有题库区分，并提供重试');
  server.blockBank = false;await click('[data-action="bankRetry"]');
  await poll("!!document.querySelector('.bank-item [data-action=bankOpen]')");
  ok(true,'题库加载恢复后重试成功');
 }
 console.log('EXPERIENCE COMPLETED',checks);



 } finally {
    try { cdp?.ws.close(); } catch {}
    proc.kill();
    if (proc.exitCode === null && proc.signalCode === null) {
      await new Promise(resolve => {
        const timer = setTimeout(resolve, 4000);
        proc.once('exit', function () { clearTimeout(timer); resolve(); });
      });
    }
    await new Promise(resolve => server.close(resolve));
    if (path.dirname(path.resolve(profile)) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('athena-experience-ui-')) {
      for (let attempt = 0; attempt < 10; attempt++) {
        try { fs.rmSync(profile, { recursive: true, force: true }); break; }
        catch (error) { if (attempt === 9) console.warn('无法清理临时浏览器目录：' + profile); else await sleep(250); }
      }
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
