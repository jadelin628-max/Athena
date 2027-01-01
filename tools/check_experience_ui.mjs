#!/usr/bin/env node
/* 真实操作检查：零 npm 依赖，使用临时独立浏览器配置，不读写用户浏览器。
 * 使用 Node 原生 WebSocket（Node >=22）；CHROME_PATH 可指定 Chrome/Edge。
 */

import http from 'node:http';
import {createHash} from 'node:crypto';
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
      if (srv.previous) {
        const previous=path.resolve(srv.previous,rel);
        if (!previous.startsWith(srv.previous+path.sep) || !fs.existsSync(previous) || !fs.statSync(previous).isFile()) {
          res.writeHead(404); res.end(); return;
        }
        res.writeHead(200,{'Content-Type':MIME[path.extname(previous)]||'application/octet-stream'});
        fs.createReadStream(previous).pipe(res); return;
      }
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
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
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
 // 浏览器可能仍在写入启动文件。等端口和浏览器路径两行都可读。
 let port;
 for(let i=0;i<80;i++){
   try{
     const [line,endpoint]=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/);
     if(endpoint?.startsWith('/devtools/browser/') && /^\d+$/.test(line) && +line>0 && +line<=65535){
       port=Number(line);
       break;
     }
   }catch(error){if(error.code!=='ENOENT' && error.code!=='EBUSY')throw error;}
   await sleep(100);
 }
 assert.ok(port,'浏览器未写入完整调试地址');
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
 if (process.argv.includes('--plan-sync-only')) {
  // 隔离配置与网络。仅缩短自动同步的防抖等待，保留真实编码、加载和表单保存路径。
  await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{
    const original=window.fetch, timer=window.setTimeout;
    window.setTimeout=(fn,ms,...args)=>timer(fn,ms===30000?350:ms,...args);
    const cloud={version:1,items:[{id:'remote',name:'Remote',purpose:'系统学习',date:'',minutes:80,fresh:15,
      review:null,rotate:false,mode:'等权',subjects:[{sid:'math3',weight:1}]}],deleted:[]};
    const encoded=()=>btoa(Array.from(new TextEncoder().encode(JSON.stringify(cloud)),b=>String.fromCharCode(b)).join(''));
    window.__remoteUpdate=remove=>{
      const plan=JSON.parse(localStorage.athena_plans_v1).items[0];
      cloud.items=remove?[]:[{...plan,name:'Updated',versions:{...plan.versions,name:(plan.versions.name||0)+1}}];
      cloud.deleted=remove?[plan.id]:[];
      const cfg=JSON.parse(localStorage.athena_sync);
      localStorage.athena_sync=JSON.stringify({...cfg,lastSyncAt:0});
      document.dispatchEvent(new Event('visibilitychange'));
    };
    window.__planWrites=[];
    window.fetch=async(url,init={})=>{
      if (!String(url).includes('api.github.com')) return original(url,init);
      const path=new URL(url).pathname;
      const plans=path.endsWith('/data/_plans.json');
      if (init.method==='PUT') {
        if (plans) window.__planWrites.push(JSON.parse(init.body));
        return Response.json({content:{sha:'sent'}});
      }
      if (plans) return Response.json({sha:'cloud',encoding:'base64',content:encoded()});
      if (path.endsWith('/data/')) return Response.json([{name:'_plans.json',sha:'cloud'}]);
      return Response.json({message:'empty'},{status:404});
    };
    localStorage.athena_sync=JSON.stringify({repo:'mock/private',token:'fixture',enabled:true});
  })()`});
  await cdp.send('Page.navigate',{url:url+'?plan-sync'});
  await poll("document.querySelector('.plan-tools select')?.selectedOptions[0]?.text==='Remote'");
  ok(await cdp.evalExpr("JSON.parse(localStorage.athena_plans_v1).items[0].minutes===80 && !window.__planWrites.length"),'启动拉取计划并刷新首页，不回传同一配置');
  await click('.plan-tools > button');
  await fill('.plan-editor [name=name]','W'.repeat(40));
  await cdp.evalExpr("(()=>{const input=document.querySelector('.plan-editor [name=minutes]');input.value='110';input.dispatchEvent(new Event('change'))})()");
  await poll("!!document.querySelector('.plan-preview .forecast-hint')");
  await sleep(750);
  ok(await cdp.evalExpr("JSON.parse(localStorage.athena_plans_v1).items[0].minutes===80 && !window.__planWrites.length"),'预览超过同步防抖期仍不写本机或云端');
  await click('.plan-editor [type=submit]');
  await poll("window.__planWrites.length===1");
  ok(await cdp.evalExpr(`(async()=>{
    const write=window.__planWrites[0], bytes=Uint8Array.from(atob(write.content),c=>c.charCodeAt(0));
    const stream=new Blob([bytes]).stream();
    const body=await new Response(bytes[0]===31?stream.pipeThrough(new DecompressionStream('gzip')):stream).json();
    return write.sha==='cloud' && body.items[0].minutes===110 && body.items[0].versions.minutes===1 &&
      !('selected' in body) && !('log' in body.items[0]) && !window.__experienceErrors.length;
  })()`),'编辑后防抖上传仅包含配置和版本，携带云端 SHA');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:640,deviceScaleFactor:1,mobile:true});
  await click('.plan-start');
  await poll("!!document.querySelector('.plan-bar') && !!document.querySelector('.learn-wrap .front')");
  const fits=await cdp.evalExpr("document.documentElement.scrollWidth<=320 && document.querySelector('.plan-bar strong').getBoundingClientRect().right<=320");
  const current=()=>cdp.evalExpr("JSON.parse(localStorage.math3_formula_session_v2).presentedId");
  const id=await current();
  await cdp.evalExpr("window.cardNode=document.querySelector('.learn-wrap');window.__remoteUpdate(false)");
  await poll("JSON.parse(localStorage.athena_plans_v1).items[0].name==='Updated'");
  const refreshed=await cdp.evalExpr("document.querySelector('.plan-bar')?.textContent.includes('Updated')===true");
  await cdp.evalExpr("window.__remoteUpdate(true)");
  await poll("!JSON.parse(localStorage.athena_plans_v1).items.length");
  const cleared=await cdp.evalExpr("!document.querySelector('.plan-bar') && !sessionStorage.athena_running_plan_v1");
  assert.deepEqual({fits,refreshed,cleared},{fits:true,refreshed:true,cleared:true});
  assert.equal(await current(),id);
  ok(await cdp.evalExpr("window.cardNode===document.querySelector('.learn-wrap') && !window.__experienceErrors.length"),'320 像素长名称不溢出，远端更新与删除只刷新计划栏，保留当前作答');
  return;
 }
 if (process.argv.includes('--plan-ui-only')) {
  const open=async()=>{await cdp.send('Page.navigate',{url:url+'?planui='+Date.now()});await poll("!!document.querySelector('.plan-box')");};
  await open();
  ok(await cdp.evalExpr("!!document.querySelector('.today-hero') && !!document.querySelector('.subject-dashboard')"),'无计划保留单科主任务及面板');
  await cdp.evalExpr(`(()=>{
    const date=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
    const subjects=['stats','math3','econ','en','politics'].map((sid,i)=>({sid,weight:i<3?150:100}));
    localStorage.athena_plans_v1=JSON.stringify({selected:'p',items:[{id:'p',name:'五科备考',purpose:'考试备考',date,
      fresh:30,review:null,minutes:90,rotate:true,mode:'考试分值',subjects}]});
  })()`);
  await open();
  await poll("!!document.querySelector('.plan-start')");
  const stored=()=>cdp.evalExpr('localStorage.athena_plans_v1');
  const original=await stored();
  const size=async(width,height)=>{await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<800});await sleep(250);};
  const set=async (selector,value)=>cdp.evalExpr(`(()=>{const x=document.querySelector(${JSON.stringify(selector)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  for(const [w,h] of [[1280,800],[390,844],[320,640]]) {
    await size(w,h);
    ok(await cdp.evalExpr("(()=>{const b=document.querySelector('.plan-start'),r=b.getBoundingClientRect();return r.bottom<innerHeight-60&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&!document.querySelector('.today-hero,.subject-dashboard')&&document.documentElement.scrollWidth<=innerWidth})()"),w+' 首屏计划入口可点且不重复单科仪表');
  }
  ok(await cdp.evalExpr("document.querySelectorAll('.plan-readiness strong').length===3 && document.querySelector('.plan-start').innerText.includes('统计')"),'三个情景并列并显示起始科目');
  await click('.plan-tools button');
  await poll("!!document.querySelector('.plan-preview .forecast-hint')");
  const checkSize=()=>cdp.evalExpr("(()=>{const s=document.querySelector('.plan-scroll'),f=document.querySelector('.plan-footer');return s.scrollWidth<=s.clientWidth+1 && f.getBoundingClientRect().bottom<=innerHeight+1 && f.scrollWidth<=f.clientWidth+1})()");
  ok(await checkSize(),'320 像素编辑器与固定操作栏不溢出');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.allocation-strip>span')].map(x=>x.style.flexGrow).join(',')==='150,150,150,100,100'"),'权重条对应每科分值');
  const chartMatches=days=>cdp.evalExpr(`(()=>{
    const panel=document.querySelector('.plan-preview .plan-forecast');
    const bars=[...panel.querySelectorAll('.load-bar')];
    const rows=[...panel.querySelectorAll('table:last-of-type tr')].filter(tr=>tr.querySelector('td'));
    if (bars.length!==${days} || rows.length!==bars.length) return false;
    const totals=rows.map(tr=>[...tr.cells].slice(1,5).map(x=>Number(x.textContent)));
    const peak=Math.max(...totals.map(a=>a.reduce((s,n)=>s+n,0)));
    return bars.every((bar,i)=>{
      const [fresh,due,again,added]=totals[i];
      const height=k=>parseFloat(bar.querySelector(k).style.height);
      return Math.abs(height('.load-new')-100*fresh/(peak||1))<0.001 &&
        Math.abs(height('.load-review')-100*(due+again+added)/(peak||1))<0.001;
    });
  })()`);
  ok(await chartMatches(14),'默认两周负载与每日明细一致');
  await set('.plan-preview .plan-forecast select','30');
  ok(await chartMatches(30) && await checkSize(),'30 天切换重绘且不溢出');
  await set('[name=mode]','等权');
  await set('[name=mode]','自定义');
  await set('.budget-course input','7');
  await set('[name=mode]','考试分值');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.budget-course input')].map(x=>x.value).join(',')==='150,150,150,100,100'"),'切换分配方式保留分值');
  await set('[name=mode]','自定义');
  ok(await cdp.evalExpr("document.querySelector('.budget-course input').value==='7'"),'自定义草稿独立');
  await set('[name=fresh]',0);
  await click('.preview-jump');
  await poll("document.querySelector('.plan-preview .forecast-hint')?.textContent.includes('还差')");
  ok(await chartMatches(14) && await cdp.evalExpr("document.querySelector('.plan-preview .load-axis').textContent.includes('峰值 0 张')"),'无新学和复习时负载归零');
  await click('.plan-preview .plan-forecast summary');
  await click('.plan-preview .plan-timing summary');
  ok(await checkSize(),'窄屏试算与计时依据不溢出');
  await set('[name=reviewMode]','指定目标');
  ok(await cdp.evalExpr("document.querySelector('.plan-footer [type=submit]').disabled && document.querySelector('.plan-footer .plan-start').disabled"),'指定复习目标需填写张数');
  await set('[name=review]',0);
  await click('.plan-picker summary');
  await fill('.plan-picker [type=search]','统计');
  ok(await cdp.evalExpr("document.querySelectorAll('.plan-grid button:not([hidden])').length===1"),'按名称筛选科目');
  await click('.plan-picker .plan-tags button:last-child');
  ok(await cdp.evalExpr("document.querySelector('.plan-footer [type=submit]').disabled && document.querySelector('.plan-footer .plan-start').disabled && document.querySelector('.plan-message').innerText.includes('至少')"),'清空时禁用两种保存并提示');
  assert.equal(await stored(),original);
  await clickText('取消');
  assert.equal(await stored(),original);
  await click('.plan-courses summary');
  await click('.plan-subject');
  await poll("!!document.querySelector('.plan-bar')");
  ok(await cdp.evalExpr("sessionStorage.athena_running_plan_v1==='p' && localStorage.formula_app_subject==='stats' && !window.__experienceErrors.length"),'指定科目保留计划上下文');
  console.log('PLAN UI COMPLETED '+checks);
  return;
 }
 if (process.argv.includes('--forecast-only')) {
  const open=async()=>{await cdp.send('Page.navigate',{url:url+'?forecast='+Date.now()});await poll("!!document.querySelector('.plan-box')");};
  await open();
  await cdp.evalExpr(`(()=>{
    localStorage.athena_courses_v1='["stats"]';
    localStorage.athena_plans_v1=JSON.stringify({selected:'old',items:[{id:'old',name:'旧计划',purpose:'系统学习',
      date:'2099-01-01',mode:'等权',fresh:10,review:null,minutes:60,rotate:false,subjects:[{sid:'stats',weight:1}]}]});
    localStorage.stats_formula_srs_v1=JSON.stringify({cards:{keep:{notes:'保留',stab:5}},settings:{dailyNew:7},log:{revlogs:[]}});
  })()`);
  await open();
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:740,deviceScaleFactor:1,mobile:true});
  const snapshot=()=>cdp.evalExpr('[localStorage.athena_plans_v1,localStorage.stats_formula_srs_v1]');
  const before=await snapshot();
  await click('.plan-forecast summary');
  await poll("document.querySelectorAll('.plan-forecast tr').length===15");
  await cdp.evalExpr("(()=>{const s=document.querySelector('.plan-forecast select');s.value=30;s.onchange()})()");
  ok(await cdp.evalExpr("document.querySelectorAll('.plan-forecast tr').length===31 && document.querySelector('.plan-forecast').innerText.includes('样本不足')"),'旧计划可展开和切换预测期');
  ok(await cdp.evalExpr('document.documentElement.scrollWidth<=320'),'预测窄屏无横向溢出');
  assert.deepEqual(await snapshot(),before);
  await click('.plan-tools button');
  await click('.plan-calendar input');
  await fill('[name=reserve]',2);
  await clickText('取消');
  assert.deepEqual(await snapshot(),before);
  await click('.plan-tools button');
  ok(await cdp.evalExpr("document.querySelectorAll('.plan-calendar input:checked').length===7"),'取消后保留旧计划和全部学习日');
  await click('.plan-calendar input');
  await fill('[name=reserve]',2);
  await click('.plan-editor [type=submit]');
  await open();
  await click('.plan-forecast summary');
  await poll("document.querySelector('.plan-forecast').innerText.includes('预留 2 天')");
  const [saved,study]=await snapshot(), p=JSON.parse(saved).items[0];
  ok(study===before[1] && p.reserve===2 && p.studyMask===125 && p.versions.reserve===1 && p.versions.studyMask===1,'仅显式保存日历配置，重载后生效，学科库不变');
  ok(await cdp.evalExpr('!window.__experienceErrors.length'),'无运行错误');
  await cdp.evalExpr(`(()=>{
    const date=i=>{const d=new Date();d.setDate(d.getDate()+i);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
    const book=JSON.parse(localStorage.athena_plans_v1), plan=book.items[0];
    plan.date=date(14);plan.minutes=2;
    localStorage.athena_plans_v1=JSON.stringify(book);
    const db=JSON.parse(localStorage.stats_formula_srs_v1);
    db.log.studyTime={};
    for(let i=1;i<=3;i++){
      db.log.studyTime[date(-i)]=240000;
      for(let k=0;k<4;k++)db.log.revlogs.push({k:'k',t:+new Date(date(-i)+'T12:00:00'),r:3,cid:'old'+k,st:2});
    }
    localStorage.stats_formula_srs_v1=JSON.stringify(db);
  })()`);
  await open();
  await poll("document.querySelector('.plan-readiness')?.textContent.includes('按时间预算')");
  const original=await snapshot();
  const summary=await cdp.evalExpr("document.querySelector('.plan-readiness').textContent");
  ok(summary.includes('自然保持 0%') && !summary.includes('不足') && !summary.includes('按配额 0%'),'未学科目按未来配额和预算预测');
  await click('.plan-forecast summary');
  await poll("document.querySelector('.forecast-readiness')?.textContent.includes('张次')");
  const detail=await cdp.evalExpr("document.querySelector('.forecast-readiness').textContent");
  await cdp.evalExpr("(()=>{const s=document.querySelector('.plan-forecast select');s.value=7;s.onchange()})()");
  ok(detail===await cdp.evalExpr("document.querySelector('.forecast-readiness').textContent"),'切换负载期不改变目标日');
  assert.deepEqual(await snapshot(),original);
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=320 && !window.__experienceErrors.length"),'准备度窄屏无溢出，查看不写入');
  await click('.plan-start');
  await poll("!!document.querySelector('.plan-bar')");
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await click('[data-shell="stats"]');
  await poll("!!document.querySelector('.stats-view .plan-readiness')");
  ok(summary===await cdp.evalExpr("document.querySelector('.stats-view .plan-readiness').textContent"),'执行计划时单科统计与首页使用同一预测');
  console.log('FORECAST COMPLETED '+checks);
  return;
 }
 if (process.argv.includes('--plans-only')) {
  const open=async()=>{await cdp.send('Page.navigate',{url:url+'?plan='+Date.now()});await poll("!!document.querySelector('.plan-box')");};
  await open();
  await cdp.evalExpr(`(()=>{
    localStorage.athena_courses_v1='["stats","math3"]';
    localStorage.athena_budget_v1=JSON.stringify({minutes:75,courses:{stats:{weight:2,date:'2032-01-02'},math3:{weight:1,date:'2032-02-02'}}});
    localStorage.athena_rotate_v1='true';
    localStorage.stats_formula_srs_v1=JSON.stringify({settings:{dailyNew:500},cards:{kept:{notes:'保留',lastR:100,stab:32}},log:{mastery:{old:42}}});
  })()`);
  await open();
  await poll("!!document.querySelector('.plan-summary')");
  const book=()=>cdp.evalExpr("JSON.parse(localStorage.athena_plans_v1)");
  const first=(await book()).items[0];
  ok(first.conflict && !first.date && first.minutes===75 && first.rotate && first.fresh>=500,'旧设置迁移保留冲突与大额上限');
  const original=await cdp.evalExpr('localStorage.stats_formula_srs_v1');
  await click('.plan-tools button:nth-of-type(2)');
  await click('.plan-grid [data-sid="stats"]');
  await fill('.plan-editor [name=name]','统计单科');
  await click('.plan-editor [type=submit]');
  await poll("document.querySelectorAll('.plan-subject').length===1");
  ok((await book()).items.length===2,'同科多计划可共存');
  await open();
  await poll("document.querySelectorAll('.plan-subject').length===1");
  ok(await cdp.evalExpr("document.querySelector('.plan-tools select').selectedOptions[0].text==='统计单科'"),'刷新保留当前计划');
  await cdp.evalExpr("(()=>{const s=document.querySelector('.plan-tools select');s.selectedIndex=0;s.dispatchEvent(new Event('change'))})()");
  await poll("document.querySelectorAll('.plan-subject').length===2");
  await click('.plan-tools button');
  await cdp.evalExpr('window.confirm=()=>true');
  await click('.plan-more summary');
  await click('.plan-delete');
  ok((await book()).items.length===1 && await cdp.evalExpr('localStorage.stats_formula_srs_v1')===original,'删除计划保留学科历史、笔记和记忆');
  await click('.plan-start');
  await poll("!!document.querySelector('.plan-bar')");
  ok(await cdp.evalExpr("document.querySelector('.plan-bar').innerText.includes('统计单科') && !document.querySelector('.plan-bar').innerText.includes('下一科') && !window.__experienceErrors.length"),'单科学习不轮换');
  await click('.controls [data-action=reveal]');
  await click('.rating [data-arg="2"]');
  await poll("document.querySelector('.memory-metrics')?.textContent.includes('稳定度')");
  ok(await cdp.evalExpr("document.querySelector('.memory-metrics').textContent.includes('掌握度')"),'已评分卡详情同时展示回忆率与稳定度');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await click('[data-shell="stats"]');
  await poll("document.querySelector('.stats-view')?.textContent.includes('稳定度中位数')");
  ok(await cdp.evalExpr("document.querySelector('.stats-view').textContent.includes('平均掌握度') && !window.__experienceErrors.length"),'单科统计展示掌握度与稳定度中位数');
  return;
 }
 if (process.argv.includes('--trace-only')) {
  const js = expr=>cdp.evalExpr(expr);
  const enter = async (sid,label)=>{
    await js("localStorage.setItem('formula_app_subject','"+sid+"')");
    await cdp.send('Page.navigate',{url:url+'?'+label});
    const sel='[data-home-subject='+sid+'][data-home-task=learn]';
    await poll("location.search==='?"+label+"' && !!document.querySelector('"+sel+"')");
    await click(sel);
    await poll("!!document.querySelector('.learn-wrap .front')");
  };
  const layer = id=>poll("document.querySelector('.trace-page')?.dataset.cardId==='"+id+"'");
  const follow = async id=>{await click('.trace-panel [data-trace-id="'+id+'"]');await layer(id)};
  const note = '.trace-notes textarea';
  const origin = ()=>js("(()=>{const s=document.querySelector('.trace-target');s.value='origin';s.dispatchEvent(new Event('change'))})()");
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap')");
  await enter('stats','seed');
  await cdp.send('Page.navigate',{url:url+'?home'});
  await poll("location.search==='?home' && !!document.querySelector('.home-wrap')");
  await js(`(()=>{
    const s=JSON.parse(localStorage.stats_formula_session_v2);
    Object.assign(s,{deck:['pb07'],pos:0,frontier:0,presentedId:'pb07'});
    localStorage.stats_formula_session_v2=JSON.stringify(s);
  })()`);
  await enter('stats','bayes');
  ok(await js("document.querySelector('.learn-wrap .front').textContent.includes('贝叶斯') && !document.querySelector('.trace-links').offsetHeight"),'独立回答前没有可见的关系提示');
  const before = await js("localStorage.stats_formula_session_v2");
  await click('.first-study');
  await click('.learn-wrap [data-trace-id=pb06]');
  await layer('pb06');
  ok(await js("!!document.querySelector('.trace-page .answer-body .katex') && !!document.querySelector('.trace-reason')"),'全概率公式直接显示完整公式及前置解释');
  await snap('trace-stats-mobile');
  await click('.trace-notes summary');await fill(note,'全概率 · 分割');
  await origin();await fill(note,'贝叶斯 · 分母');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:500,deviceScaleFactor:1,mobile:true});
  await js("document.querySelector('.trace-body').addEventListener('click',()=>window.traceOffset=document.querySelector('.trace-body').scrollTop,{once:true,capture:true})");
  await follow('pb05');await follow('pb04');
  await key('2');
  await click('.trace-repair');
  ok(await js("document.querySelector('.trace-repair').disabled"),'临时补卡不可重复添加');
  await key('Escape');await layer('pb05');
  await click('.trace-return');await layer('pb06');
  ok(await js("document.querySelector('.trace-notes').open && document.querySelector('.trace-notes textarea').value==='贝叶斯 · 分母'"),'逐层返回保留展开位置及笔记归属');
  ok(await js("window.traceOffset>0 && Math.abs(document.querySelector('.trace-body').scrollTop-window.traceOffset)<2"),'窄屏逐层返回恢复面板滚动位置');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await click('.trace-panel [data-group=辨析]');await click('.trace-panel [data-trace-id=pb07]');
  ok(await js("!document.querySelector('dialog.trace-panel') && !!document.querySelector('.reading-now .finish-reading') && document.querySelector('.learn-wrap .card-notes').value==='贝叶斯 · 分母'"),'循环回到原卡，保留研读及原卡笔记');
  assert.equal(await js("localStorage.stats_formula_session_v2"),before);
  await poll("JSON.parse(localStorage.stats_formula_srs_v1).cards.pb07.notes==='贝叶斯 · 分母'");
  ok(await js(`(()=>{const d=JSON.parse(localStorage.stats_formula_srs_v1);
    return d.cards.pb06.notes==='全概率 · 分割' && ['pb07','pb06','pb05','pb04'].every(id=>d.cards[id].state==='new'&&!d.cards[id].lastR)
    && !localStorage.athena_read_v1_stats && JSON.parse(localStorage.athena_repair_v1_stats).length===1})()`),'查阅及笔记不写评分、研读或额外补卡');
  await click('.learn-support summary');
  await click('[data-action=bankTagJump][data-arg=pb07]');
  await click('[data-action=bankOpen][data-arg="st-2022-17"]');
  await click('.bank-tag-row-detail [data-arg=pb07]');
  await layer('pb07');await follow('pb06');await follow('pb05');await follow('pb04');
  await click('.trace-notes summary');await origin();await fill(note,'确诊与患病的条件不同');
  await click('.trace-close');
  ok(await js("document.querySelector('.bank-detail-body .card-notes').value==='确诊与患病的条件不同' && document.querySelector('.bank-detail-body').textContent.includes('确诊')"),'从条件概率直接返回原卷并保留真题笔记');
  await click('.bank-detail-body [data-action=bankAddWrong]');
  await poll("Object.keys(JSON.parse(localStorage.stats_formula_srs_v1).wrongs).length===1");
  // 新转入的错题次日才到期，在隔离配置中模拟已到期。
  await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"if(location.search==='?retry'){const d=JSON.parse(localStorage.stats_formula_srs_v1);Object.values(d.wrongs)[0].due=Date.now()-1000;localStorage.stats_formula_srs_v1=JSON.stringify(d)}"});
  await cdp.send('Page.navigate',{url:url+'?retry'});
  await poll("location.search==='?retry' && !!document.querySelector('[data-home-task=wrong]')");
  await click('[data-home-task=wrong]');
  await poll("!!document.querySelector('.wrong-learn')");
  ok(await js("!document.querySelector('.wrong-learn [data-action=trace]')?.offsetHeight"),'错题重做前不显示知识点');
  await click('[data-action=wreveal]');
  await click('.wrong-learn [data-arg=pb07]');await layer('pb07');
  await click('.trace-notes summary');await origin();await fill(note,'重做先区分已知事件');
  await click('.trace-close');
  ok(await js("document.querySelector('.wrong-learn .card-notes').value==='重做先区分已知事件' && !!document.querySelector('[data-action=wretry]')"),'返回保持错题解析阶段与独立笔记');
  await click('[data-action=wretry]');
  ok(await js("!document.querySelector('.wrong-learn [data-action=trace]')?.offsetHeight"),'遮答再做不泄露知识点');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:850,deviceScaleFactor:1,mobile:false});
  await enter('math3','cross');
  await click('#subnav [data-arg="bank"]');
  await poll("!!document.querySelector('.bank-item [data-action=bankOpen]')");
  await click('.bank-item [data-action=trace][data-arg^="stats:"]');
  await poll("!!document.querySelector('.trace-page')");
  const target=await js("document.querySelector('.trace-page').dataset.cardId");
  await snap('trace-cross-desktop');
  await click('.trace-repair');
  await click('.trace-close');
  await click('.bank-item [data-action=trace][data-arg^="stats:"]');
  await layer(target);
  ok(await js("document.querySelector('.trace-repair').disabled && JSON.parse(localStorage.athena_repair_v1_stats).length===2 && !localStorage.athena_repair_v1_math3"),'跨科补卡落在统计，重复打开不再添加');
  await click('.trace-notes summary');await fill(note,'跨科查阅');
  await click('.trace-close');
  ok(await js("localStorage.formula_app_subject==='math3' && !!document.querySelector('.bank-item') && JSON.parse(localStorage.stats_formula_srs_v1).cards['"+target+"'].notes==='跨科查阅'"),'跨科查看后保留数三题库并将笔记记入统计');
  // 相关系数检验共有 44 个间接和直接前置，本层只有三个。
  await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.search==='?branches'){
    const s=JSON.parse(localStorage.stats_formula_session_v2);
    Object.assign(s,{deck:['reg10'],pos:0,frontier:0,presentedId:'reg10'});
    localStorage.stats_formula_session_v2=JSON.stringify(s);
    localStorage.removeItem('athena_repair_v1_stats');
    const d=JSON.parse(localStorage.stats_formula_srs_v1);
    Object.assign(d.cards.reg07,{state:'review',lastR:Date.now(),due:Date.now()+86400000});
    localStorage.stats_formula_srs_v1=JSON.stringify(d);
  }`});
  await enter('stats','branches');
  await click('[data-action=reveal]');
  await click('.learn-wrap [data-group=前置]');
  ok(await js("document.querySelectorAll('.learn-wrap .trace-link').length===3"),'复杂节点只列三项直接前置');
  await click('.learn-wrap [data-trace-id=reg07]');await layer('reg07');
  ok(await js("document.querySelector('.trace-repair').disabled && document.querySelector('.trace-repair').textContent==='今日已复习'"),'已复习卡只查阅不重复补卡');
  await snap('trace-regression');
  await follow('sm07');await click('.trace-close');
  ok(await js("!!document.querySelector('.rating:not(.hidden)') && !document.querySelector('.reading-now') && !localStorage.athena_repair_v1_stats"),'核对中关闭面板，评分栏原样保留');
  assert.deepEqual(await js('window.__experienceErrors'),[]);
  console.log('TRACE COMPLETED',checks);
  return;
 }
 if (process.argv.includes('--step-only')) {
  const enter = async label => {
    await cdp.send('Page.navigate',{url:url+'?'+label});
    await poll("location.search==='?"+label+"' && !!document.querySelector('[data-home-subject=macro][data-home-task=learn]')");
    await click('[data-home-subject=macro][data-home-task=learn]');
    await poll("!!document.querySelector('.knowledge-card-view')");
    await sleep(500);
  };
  const session=()=>cdp.evalExpr('JSON.parse(localStorage.macro_formula_session_v2)');
  const db=()=>cdp.evalExpr('JSON.parse(localStorage.macro_formula_srs_v1)');
  const tap=async sel=>{await cdp.evalExpr("document.querySelector("+JSON.stringify(sel)+").click()");await sleep(350)};
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap')");
  await cdp.evalExpr("localStorage.setItem('formula_app_subject','macro')");
  await enter('seed');
  const first=(await session()).deck[0];
  await cdp.evalExpr(`(()=>{
    const d=JSON.parse(localStorage.macro_formula_srs_v1);
    Object.assign(d.cards['${first}'],{state:'relearning',due:Date.now()+60000,lastR:Date.now()-86400000,ivl:1,stab:2,diff:5,reps:3,fsrsInit:1});
    localStorage.macro_formula_srs_v1=JSON.stringify(d);
    localStorage.removeItem('macro_formula_session_v2');
  })()`);
  await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{
    const set=window.setTimeout, clear=window.clearTimeout, timers=new Map();
    window.setTimeout=(fn,ms,...args)=>{
      const t=set(fn,ms,...args);
      if(ms>50000 && ms<62000) timers.set(t,fn);
      return t;
    };
    window.clearTimeout=t=>{timers.delete(t);clear(t)};
    window.advance=()=>{
      const now=Date.now();Date.now=()=>now+63000;
      for(const [t,fn] of [...timers]){clear(t);timers.delete(t);fn()}
    };
  })()`});
  await enter('review');
  const before=await session(), second=before.deck[before.pos], prior=await db();
  assert.equal(prior.cards[first].state,'relearning');
  assert.notEqual(first,second);
  if(process.argv.includes('--reading')) await tap('.first-study');
  if(process.argv.includes('--answer')) await tap('[data-action=reveal]');
  ok(await cdp.evalExpr(`(()=>{
    const view=document.querySelector('.knowledge-card-view'), notes=view.querySelector('.card-notes');
    const phase=view.className;
    notes.value='保留草稿';advance();
    return view.isConnected && view.className===phase && notes.value==='保留草稿';
  })()`),'63 秒后保留题面、输入和翻面状态');
  const after=await session();
  assert.equal(after.deck[after.pos],second);
  assert.equal((await db()).cards[first].due,prior.cards[first].due);
  if(process.argv.includes('--resume')) {
    await cdp.evalExpr("sessionStorage.stepNow=Date.now()");
    await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"Date.now=()=>Number(sessionStorage.stepNow)"});
    await enter('resume');
    const restored=await session();
    assert.equal(restored.deck[restored.pos],second);
    if (process.argv.includes('--answer')) {
      ok(await cdp.evalExpr("!!document.querySelector('.knowledge-card-view .rating.hidden')"),'刷新恢复原题并重新遮答');
      await tap('.controls [data-action=reveal]');
    }
  }
  if(process.argv.includes('--reading')) await tap('.finish-reading');
  else {
    if(!process.argv.includes('--answer')) await tap('[data-action=reveal]');
    await tap('.rate.r2');
    if(process.argv.includes('--undo')) {
      await tap('[data-action=undo]');
      const restored=await session();
      assert.equal(restored.deck[restored.pos],second);
      assert.equal((await db()).cards[second].state,'new');
      await tap('[data-action=reveal]');
      await tap('.rate.r2');
    }
    await tap('[data-action=gofront]');
    // 首评前没有可提取性，hist 不应伪造观测。真实首评以评分日志和当天计数核对。
    const rated=await db();
    const entries=rated.log.revlogs.filter(x=>x.cid===second && x.k==='k');
    assert.deepEqual(entries.map(x=>[x.st,x.r]),[[0,3]]);
    assert.equal(rated.log.counts[before.day].n,1);
    assert.equal(rated.cards[second].hist.length,0);
    assert.ok(rated.cards[second].lastR>0);
  }
  const end=await session();
  assert.equal(end.deck[end.pos],first);
  assert.equal(end.deck.filter(x=>x===first).length,1);
  assert.equal(end.cap,before.cap);
  console.log('PASS 到期卡唯一接续，名额与到期时间不变');
  return;
 }
 if (process.argv.includes('--course-route-only')) {
  const js=expr=>cdp.evalExpr(expr);
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap')");
  await js(`(()=>{
    const items=['系统学习','考试备考'].map((purpose,i)=>({id:'p'+i,name:purpose,purpose,date:'',
      fresh:10,review:null,minutes:60,rotate:false,mode:'等权',subjects:[{sid:'inv',weight:1}]}));
    localStorage.athena_plans_v1=JSON.stringify({selected:'p0',items});
  })()`);
  const enter=async i=>{
    await cdp.send('Page.navigate',{url:url+'?course='+i+Date.now()});
    await poll("!!document.querySelector('.plan-start')");
    await js("(()=>{const x=document.querySelector('.plan-switch select');x.value='p"+i+"';x.dispatchEvent(new Event('change',{bubbles:true}))})()");
    await click('.plan-start');
    await poll("!!document.querySelector('.plan-bar') && !!document.querySelector('.learn-wrap .front')");
    await poll("!!localStorage.inv_formula_srs_v1");
    return js("JSON.parse(localStorage.inv_formula_session_v2)");
  };
  const memory=()=>js("(()=>{const d=JSON.parse(localStorage.inv_formula_srs_v1);return JSON.stringify([d.cards,d.log.revlogs,d.log.counts,d.log.newIntro])})()");
  const base=await enter(0), before=await memory();
  const route=await js('window.ATHENA_ROUTES.inv');
  assert.deepEqual(base.deck,route.base.slice(0,base.deck.length));
  const exam=await enter(1);
  assert.equal(exam.presentedId,base.presentedId);
  assert.notDeepEqual(base.deck,exam.deck);
  assert.deepEqual(exam.deck,route.exam.filter(id=>base.deck.includes(id)));
  assert.equal(await memory(),before);
  ok(true,'考试计划切换仅调同一科待学顺序，保留当前题、引入、评分和记忆');
  const again=await enter(0);
  assert.deepEqual(again.deck,base.deck);
  assert.equal(await memory(),before);
  ok(await js("!window.__experienceErrors.length"),'切回通用计划恢复原队列且不重复计数');
  return;
 }
 if (process.argv.includes('--stats-route-only')) {
  const js=expr=>cdp.evalExpr(expr);
  const {simulate}=await import('./stats-route.mjs');
  const {rows}=simulate();
  const ids=rows.map(r=>r.id);
  const boundary=rows.findIndex(r=>r.phase===2);
  const enter=async(sid,label)=>{
    await js("localStorage.formula_app_subject='"+sid+"'");
    await cdp.send('Page.navigate',{url:url+'?'+label});
    const sel='[data-home-subject='+sid+'][data-home-task=learn]';
    await poll("location.search==='?"+label+"' && !!document.querySelector('"+sel+"')");
    await click(sel);
    await poll("!!document.querySelector('.learn-wrap .front')");
    return js("JSON.parse(localStorage."+sid+"_formula_session_v2)");
  };
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap')");
  await enter('stats','first');
  await click('#menuToggle');await sleep(320);
  await click('[data-action=nav][data-arg=settings]');
  await click('[data-settings-tab=study]');
  const field="document.querySelector('input[aria-label=每日新卡上限]')";
  await poll("!!"+field);
  await js("[..."+field+".closest('.setting-row').querySelectorAll('button')].find(b=>b.textContent==='全局').click()");
  await js("(()=>{const x="+field+";x.value=150;x.dispatchEvent(new Event('change',{bubbles:true}))})()");
  await sleep(600);
  const econ=await enter('econ','other');
  assert.equal(econ.cap,150);
  assert.equal(econ.deck.length,150);
  const first=await enter('stats','reload');
  assert.equal(first.cap,150);
  assert.deepEqual(first.deck,ids.slice(0,150));
  ok(boundary>0 && boundary<150,'全局上限 150 在两科生效，统计学第一批跨阶段顺序正确');
  await enter('econ','away');
  await js("(()=>{const d=JSON.parse(localStorage.stats_formula_srs_v1);for(const id of "+JSON.stringify(ids.slice(0,boundary))+"){Object.assign(d.cards[id],{state:'review',due:Date.now()+86400000,stab:5,reps:1,fsrsInit:1})}localStorage.stats_formula_srs_v1=JSON.stringify(d);localStorage.removeItem('stats_formula_session_v2')})()");
  const next=await enter('stats','second');
  assert.deepEqual(next.deck,ids.slice(boundary,boundary+150));
  const again=await enter('stats','resume');
  assert.deepEqual(again.deck,next.deck);
  ok(await js("!window.__experienceErrors.length"),'第一阶段已学时接续第二阶段，刷新不重复');
  await enter('econ','legacy-setup');
  // 升级前已读过事件计数，改边后的协方差基础尚未接触。当天只剩一个名额。
  await js(`(()=>{
    const db=JSON.parse(localStorage.stats_formula_srs_v1);
    db.log.counts['${again.day}'].n=149;
    db.cards['${ids[0]}'].due=Date.now()-60000;
    for(const id of ['pb18-2','stbase3']) db.cards[id]={state:'new',reps:0};
    localStorage.athena_read_v1_stats=JSON.stringify({'pb18-2':{at:Date.now()-100000,gap:2}});
    localStorage.stats_formula_srs_v1=JSON.stringify(db);
    localStorage.removeItem('stats_formula_session_v2');
  })()`);
  const legacy=await enter('stats','legacy');
  assert.deepEqual(legacy.deck,[ids[0],'pb18-2']);
  const db=await js("JSON.parse(localStorage.stats_formula_srs_v1)");
  assert.equal(db.log.counts[again.day].n,149);
  assert.equal(db.cards['pb18-2'].state,'new');
  assert.equal(db.cards[ids[0]].reps,1);
  ok(await js("!window.__experienceErrors.length"),'升级时到期复习保留，已研读卡占最后一个名额，未虚增首评');
  return;
 }
 if (process.argv.includes('--daily-only')) {
  const course=JSON.parse(fs.readFileSync(path.join(ROOT,'content/subjects/macro.json'),'utf8'));
  const size=course.DATA.filter(c=>!c.archived).length;
  const selector='[data-home-subject="macro"][data-home-task="learn"]';
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap')");
  await cdp.evalExpr("localStorage.setItem('formula_app_subject','macro')");
  const home=async label=>{
    await cdp.send('Page.navigate',{url:url+'?'+label});
    await poll("location.search==='?"+label+"' && !!document.querySelector("+JSON.stringify(selector)+")");
  };
  let peak=0;
  for(const cap of [99,105,10000,1,0]){
    await home('set'+cap);
    await click('#menuToggle');await sleep(320);
    await click('[data-action=nav][data-arg=settings]');
    await click('[data-settings-tab=study]');
    const field='input[aria-label=每日新卡上限]';
    await poll("!!document.querySelector('"+field+"')");
    ok(await cdp.evalExpr("(()=>{const x=document.querySelector('"+field+"');if(x.max)return false;x.value="+cap+";x.dispatchEvent(new Event('change',{bubbles:true}));return true})()"),'设置 '+cap);
    await sleep(750);
    await home('reload'+cap);
    await click(selector);
    await sleep(450);
    const s=await cdp.evalExpr("JSON.parse(localStorage.macro_formula_session_v2)");
    assert.equal(s.cap,cap);
    const intro=await cdp.evalExpr("JSON.parse(localStorage.macro_formula_srs_v1).log.newIntro.ids");
    peak=Math.max(peak,cap);
    assert.equal(intro.length,Math.min(size,peak));
    assert.ok(s.deck.every(id=>intro.includes(id)));
    assert.equal(s.deck.length,Math.min(cap,size));
    const seen=new Set();
    for(const id of s.deck){
      for(const e of course.REL[id]||[])if(e.tag==='前置')assert.ok(seen.has(e.to),id+' 先于 '+e.to);
      seen.add(id);
    }
    assert.equal(seen.size,s.deck.length);
    ok(await cdp.evalExpr("!window.__experienceErrors.length && !document.querySelector('.learn-wrap')?.innerText.includes('再来一批（0 张）')"),'重载后上限和前置正确 '+cap);
  }
  return;
 }
 if (process.argv.includes('--upgrade-only')) {
  assert.ok(process.env.ATHENA_PREVIOUS,'请指定上一版静态产物目录 ATHENA_PREVIOUS');
  server.previous=path.resolve(process.env.ATHENA_PREVIOUS);
  const previous=fs.readFileSync(path.join(server.previous,'app.js'),'utf8').match(/const VERSION = '([^']+)'/)[1];
  const current=buildProduct().match(/const VERSION = '([^']+)'/)[1];
  // 预发行分支可沿用正式版显示版本。始终核对实际交付脚本，发布验收仍要求升版。
  if (!process.argv.includes('--same-version')) assert.notEqual(current,previous);
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
  const priorHash=digest(fs.readFileSync(path.join(server.previous,'app.js')));
  const currentHash=digest(buildProduct());
  assert.notEqual(priorHash,currentHash);
  const servedHash=()=>cdp.evalExpr(`(async()=>{
    const bytes=await (await fetch('./app.js',{cache:'no-store'})).arrayBuffer();
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
  })()`);
  await cdp.send('Page.navigate',{url});
  await poll("!!navigator.serviceWorker.controller && !!document.querySelector('.home-wrap')");
  ok(await cdp.evalExpr("document.querySelector('.app-version').innerText.includes("+JSON.stringify(previous)+")"),'旧版已接管');
  assert.equal(await servedHash(),priorHash);
  const legacy=await cdp.evalExpr("!!document.querySelector('details.plan-box .plan-rotate')");
  if (legacy) {
    await click('details.plan-box > summary');
    await click('.plan-grid [data-sid="math3"]');
    await click('.plan-grid [data-sid="stats"]');
    await click('.plan-rotate input');
    await cdp.evalExpr(`(()=>{
      const set=(selector,value)=>{
        const input=document.querySelector(selector);
        input.value=value;
        input.dispatchEvent(new Event('change',{bubbles:true}));
      };
      set('.course-budget input[type=number]',95);
      set('.budget-course select',3);
      set('.budget-course input[type=date]','2032-04-03');
    })()`);
    await click('details.plan-box > summary');
  }
  await click('[data-home-subject="math3"][data-home-task="learn"]');
  await click('.first-study');
  await click('.finish-reading');
  await click('.controls [data-action="reveal"]');
  await click('.rating [data-arg="2"]');
  await sleep(800);
  const history="JSON.parse(localStorage.math3_formula_srs_v1).log.revlogs.filter(r=>r.k==='k')";
  const baseline=await cdp.evalExpr(history);
  assert.equal(baseline.length,1);
  const update=async()=>{
    await cdp.evalExpr("window.up='';navigator.serviceWorker.getRegistration().then(async r=>{await r.update();const w=r.installing||r.waiting||r.active;const report=()=>window.up=w.state;w.onstatechange=report;report()}).catch(()=>window.up='redundant')");
    await poll("['activated','redundant'].includes(window.up)");
    return cdp.evalExpr("window.up");
  };
  await cdp.evalExpr("caches.open('unrelated-site')");
  server.previous=null;
  server.blockBank=true;
  ok(await update()==='redundant','故障注入，题库缺失时拒绝不完整升级');
  ok(await cdp.evalExpr("!!navigator.serviceWorker.controller && navigator.serviceWorker.controller.state==='activated'"),'旧版本仍可服务');
  assert.equal(await servedHash(),priorHash);
  server.blockBank=false;
  ok(await update()==='activated','恢复网络后升级成功');
  await cdp.evalExpr("caches.keys().then(keys=>window.retained=keys.includes('unrelated-site'))");
  await poll("window.retained");
  server.close();server.closeAllConnections();
  await cdp.send('Page.navigate',{url:url+'?upgraded'});
  await poll("location.search==='?upgraded' && !!document.querySelector('.app-version')");
  ok(await cdp.evalExpr("document.querySelector('.app-version').innerText.includes("+JSON.stringify(current)+")"),'离线启动新版本');
  assert.equal(await servedHash(),currentHash);
  if (legacy) {
    const migrated=await cdp.evalExpr("JSON.parse(localStorage.athena_plans_v1)");
    const [plan]=migrated.items;
    assert.equal(migrated.items.length,1);
    assert.deepEqual(plan.subjects,[{sid:'math3',weight:3},{sid:'stats',weight:1}]);
    ok(migrated.selected===plan.id && plan.minutes===95 && plan.rotate && plan.date==='2032-04-03',
      '旧版真实界面填写的跨科权重、轮换、日期和分钟数离线迁移');
  }
  assert.deepEqual(await cdp.evalExpr(history),baseline);
  ok(await cdp.evalExpr("Object.keys(JSON.parse(localStorage.athena_read_v1_math3)).length===1 && !window.__experienceErrors.length"),'升级保留旧版评分与研读，其他站点缓存未删除');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:640,deviceScaleFactor:1,mobile:true});
  await click('#menuToggle');await sleep(320);
  await click('[data-action=nav][data-arg=settings]');
  await click('[data-settings-tab=about]');
  await click('[data-action=togglog]');
  await poll("!!document.querySelector('.changelog-item.current')?.offsetHeight");
  assert.equal(await cdp.evalExpr("document.querySelector('.changelog-item.current .changelog-badge').textContent"),'v'+current);
  ok(await cdp.evalExpr("document.documentElement.scrollWidth<=320 && !window.__experienceErrors.length"),'离线更新日志标明当前版本，320 像素展开无横向溢出');
  return;
 }
 if (process.argv.includes('--offline-only')) {
  await cdp.send('Page.navigate',{url});
  await poll("!!document.querySelector('.home-wrap') && !!navigator.serviceWorker.controller");
  await cdp.evalExpr("localStorage.setItem('formula_app_subject','metrics')");
  // 停掉本地源站。网络模拟仅作用于标签页时，SW 仍可能回源。
  server.close();
  server.closeAllConnections();
  await cdp.send('Page.navigate',{url:url+'?offline'});
  await poll(`location.search==='?offline' && !!document.querySelector('[data-home-subject="metrics"][data-home-task="learn"]')`);
  await click('[data-home-subject="metrics"][data-home-task="learn"]');
  await click('.first-study');
  await click('.finish-reading');
  ok(await cdp.evalExpr("Object.keys(JSON.parse(localStorage.athena_read_v1_metrics)).length===1"),'断网重载后可研读');
  await click('#subnav [data-arg="bank"]');
  await poll(`!!document.querySelector('[data-arg="metrics-2016-1723"]')`);
  await click('.bank-item-main[data-arg="metrics-2016-1723"]');
  await click('.bank-attribution summary');
  ok(await cdp.evalExpr("document.querySelector('.bank-attribution a').hostname==='economics.northwestern.edu' && !!document.querySelector('.bank-answer .katex') && !document.querySelector('.katex-error')"),'无网络打开新增断点题并渲染公式和来源');
  await cdp.send('Page.navigate',{url:url+'?offline2'});
  await poll("location.search==='?offline2' && !!document.querySelector('.home-wrap')");
  ok(await cdp.evalExpr("Object.keys(JSON.parse(localStorage.athena_read_v1_metrics)).length===1 && !window.__experienceErrors.length"),'二次离线重载保留本机研读');
  return;
 }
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
    if (['interview','xingce','shenlun'].includes(sid)) {
      await click('#subnav [data-arg="bank"]');
      ok(await cdp.evalExpr("document.querySelectorAll('.external-papers a[rel~=noopener]').length>=2 && !!document.querySelector('.external-papers .chapter-exam') && !document.querySelector('.bank-item-main')"),sid+' 回忆资料与本地考核分离');
    }
    if(manifest.banks.includes(sid)) {
      await click('#subnav [data-arg="bank"]');
      await poll("!!document.querySelector('.bank-item-main')");
      const domestic = ['corp','inv','mon','fsa'].includes(sid);
      await click(sid==='acct' ? '.bank-item-main[data-arg="ac-2004-101"]' : sid==='metrics' ? '.bank-item-main[data-arg="metrics-2016-900"]' : sid==='fsa' ? '.bank-item-main[data-arg="fs-2019-513"]' : domestic ? '.bank-item-main[data-arg*="-2023-8"]' : '.bank-item-main');
      await poll("!!document.querySelector('.bank-answer')");
      if(sid==='metrics') {
        await click('.bank-attribution summary');
        ok(await cdp.evalExpr("document.querySelector('.bank-attribution a')?.pathname.includes('14-382-econometrics') && document.querySelector('.bank-attribution').innerText.includes('2016') && !document.querySelector('.bank-answer .katex-error')"),'计量期末卷定位与公式');
      }
      if(domestic) {
        await click('.bank-attribution summary');
        const host = sid==='fsa' ? 'gs.nau.edu.cn' : 'yz.jnu.edu.cn';
        ok(await cdp.evalExpr("document.querySelector('.bank-attribution a')?.hostname==='"+host+"' && document.querySelector('.bank-attribution').innerText.includes('非校方参考答案')"),sid+' 国内原卷与解析声明');
      } else if(!['math3','stats','econ'].includes(sid))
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
    await poll("!!document.querySelector('.knowledge-card-view')");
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
  ok(await cdp.evalExpr("!!document.querySelector('.retention-panel')"),'统计显示真实回忆窗口');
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
  // 固定一条有两个严格前置的路径，避免章节重要度排序变化换掉测试对象。
  await cdp.evalExpr("document.querySelector('.atlas-search input').focus()");
  await fill('.atlas-search input','无穷小与无穷大的定义');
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
  const firstPrompt = await cdp.evalExpr("document.querySelector('.knowledge-card-view .front').textContent");
  await screen(320);
  await click('.first-study');
  ok(await cdp.evalExpr("!!document.querySelector('.reading-now .back:not(.hidden)')&&!document.querySelector('.rating .rate')"),'研读阶段显示完整答案且不能评分');
  await screen(390);
  await click('.finish-reading');
  ok(await cdp.evalExpr("Object.keys(JSON.parse(localStorage.athena_read_v1_math3)).length===1&&!!document.querySelector('.back.hidden')"),'旧进度可进入统一队列，研读后独立作答');
  for (let i=0;i<2;i++) {
    ok(await cdp.evalExpr("document.querySelector('.knowledge-card-view .front').textContent")!==firstPrompt,'穿插另一张未读卡 '+(i+1));
    await click('.first-study');
    await click('.finish-reading');
  }
  ok(await cdp.evalExpr("document.querySelector('.knowledge-card-view .front').textContent")===firstPrompt &&
    await cdp.evalExpr("!document.querySelector('.first-study') && !!document.querySelector('.back.hidden') && JSON.parse(localStorage.math3_formula_session_v2).frontier===0"),'隔两张后回到原题，隐藏答案，研读不计评分');
  await click('.controls [data-action="reveal"]');
  await click('.rating [data-arg="2"]');
  ok(await cdp.evalExpr("JSON.parse(localStorage.math3_formula_session_v2).frontier===1"),'首次独立评分才推进学习进度');
  await click('[data-action="undo"]');
  await poll("JSON.parse(localStorage.math3_formula_session_v2).frontier===0");
  await screen(1280);
  await click('[data-shell="stats"]');
  await poll("!!document.querySelector('.retention-line')");
  ok(await cdp.evalExpr("document.querySelector('.retention-cell .retention-line b').textContent==='—'"),'撤回后研读首评不计入分母');
  await cdp.send('Page.navigate',{url:url+'?planner'});
  await poll("!!document.querySelector('.plan-box')");
  await click('.today-subjects:not(.plan-box) summary');
  await click('.today-subjects:not(.plan-box) .plan-tags button');
  await click('.today-subjects:not(.plan-box) .plan-tags button:nth-child(2)');
  ok(await cdp.evalExpr("document.querySelectorAll('[data-course]:not([hidden])').length===5"),'金融与央行交集');
  await click('.plan-create');
  await click('.plan-picker .plan-tags button');
  await screen(320);
  await screen(768);
  await screen(1440);
  await cdp.evalExpr(`(()=>{const b=document.querySelector('.course-budget'),m=b.querySelector('[name=minutes]'),d=b.querySelector('[type=date]'),w=b.querySelector('[name=mode]');m.value=71;d.value='2027-02-04';w.value='考试分值';for(const el of [m,d,w])el.dispatchEvent(new Event('change'));const score=b.querySelector('.budget-course input');score.value=150;score.dispatchEvent(new Event('change'))})()`);
  ok(await cdp.evalExpr("Array.from(document.querySelectorAll('.budget-course output')).reduce((n,e)=>n+Number(e.textContent.split('/')[1].trim().split(' ')[0]),0)===71"),'跨科学习预算守恒');
  await screen(320);
  await click('.plan-rotate input');
  await click('.plan-start');
  await poll("!!document.querySelector('.plan-bar')");
  ok(await cdp.evalExpr("(()=>{const p=JSON.parse(localStorage.athena_plans_v1).items[0];return p.subjects[0].weight===150 && p.date==='2027-02-04' && p.minutes===71 && p.rotate})()"),'统一计划保存考试分值、目标日与轮换');
  const before=await cdp.evalExpr("document.querySelector('#subjectCurrent').innerText");
  await click('.plan-bar button');
  await poll("!!document.querySelector('.plan-bar')&&document.querySelector('#subjectCurrent').innerText!=="+JSON.stringify(before));
  await screen(375);
  await click('.controls [data-action=reveal]');
  await click('.rating [data-arg="2"]');
  await poll("document.querySelector('[data-action=gofront]')?.innerText.includes('下一科')");
  const sid=await cdp.evalExpr("localStorage.formula_app_subject");
  await click('[data-action=gofront]');
  await poll("!!document.querySelector('.plan-bar')&&localStorage.formula_app_subject!=="+JSON.stringify(sid));
  await click('.plan-bar button:last-child');
  ok(await cdp.evalExpr("Object.keys(localStorage).some(k=>k.startsWith('athena_outcomes_v1_'))"),'新卡评分才记录首学分组');
  ok(await cdp.evalExpr("!document.querySelector('.plan-bar')"),'跨科切换和退出');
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
  await click('.learn-support > summary');
  await fill('.knowledge-card-view .card-notes','评分后新增的笔记');
  const readNote = "(()=>{const c=JSON.parse(localStorage.math3_formula_srs_v1).cards["+JSON.stringify(revoked.cid)+"];return [c.notes,c.noteUpd]})()";
  await poll(readNote+"[0]==='评分后新增的笔记'");
  const savedNote=await cdp.evalExpr(readNote);
  assert.ok(savedNote[1]);
  await click('[data-action="undo"]');await sleep(400);
  ok(await cdp.evalExpr("(()=>{const d=JSON.parse(localStorage.getItem('math3_formula_srs_v1')),e="+JSON.stringify(revoked)+",k=[e.t,e.cid,e.r].join('|');return !d.log.revlogs.some(x=>x.t===e.t&&x.cid===e.cid&&x.r===e.r)&&!!d.log.revlogUndos[k]})()"),'撤销评分移除日志并保存跨设备撤销标记');
  await click('[data-action="reveal"]');await click('[data-action="rate"][data-arg="2"]');
  await sleep(500);await cdp.send('Page.reload');await poll("!!document.querySelector('.home-wrap')");
  await click('[data-home-subject="math3"][data-home-task="learn"]');await poll("!!document.querySelector('[data-action=gofront]')");
  assert.deepEqual(await cdp.evalExpr(readNote),savedNote,'撤销、重评和重载保留笔记及其时间戳');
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
// 系统偶尔分配到 Fetch 禁用的端口，仅在连接浏览器前重启一次。
main().catch(error=>{
  if(error.cause?.message!=='bad port')throw error;
  console.warn('本地调试端口不可用，重新启动独立浏览器。');
  return main();
}).catch(e=>{console.error(e);process.exitCode=1});
