#!/usr/bin/env node
/* 首页今日入口真实界面检查：零 npm 依赖，临时独立浏览器配置，不读写用户浏览器。
 * 仅在临时服务返回的构建中注入测试入口，项目产物不含测试钩子。
 * 使用 Node 原生 WebSocket（Node >=22）；CHROME_PATH 可指定 Chrome/Edge。
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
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
  const probe = `window.__homeCheck = {
    sampleOutlook(){
      const keys = DATA.slice(0,5).map(f=>f.id);
      const prev = keys.map(k=>DB.cards[k]);
      const start = new Date(); start.setHours(0,0,0,0);
      const offset = n => {const d=new Date(start); d.setDate(d.getDate()+n); return d.getTime();};
      try {
        keys.forEach((id,i)=>{DB.cards[id]={...defaultCard(),state:i===4?'relearning':'review',due:offset([-1,1,6,7,0][i])};});
        return studyOutlook(null).textContent;
      } finally { keys.forEach((k,i)=>{DB.cards[k]=prev[i];}); }
    },
    sampleWeek(){
      const date = new Date();
      date.setDate(date.getDate()-1);
      const yesterday = fmtDate(date);
      const ago = n => {const d = new Date(); d.setDate(d.getDate()-n); return fmtDate(d);};
      const panel = studyWeek({daily:{[todayStr()]:4,[yesterday]:8,[ago(7)]:5,[ago(48)]:6,[ago(49)]:99},studyTime:{[yesterday]:180000}});
      const sample = [panel.querySelector('.week-value').textContent,panel.querySelector('.week-day:last-child').style.getPropertyValue('--level')];
      panel.querySelector('[value=minutes]').click();
      panel.querySelectorAll('.week-day')[5].click();
      sample.push(panel.querySelector('.week-value').textContent);
      panel.querySelector('[value=count]').click();
      const period = panel.querySelector('.week-period');
      period.value = '7'; period.dispatchEvent(new Event('change'));
      return sample.concat(panel.querySelector('.week-value').textContent);
    },
    async seed(mode) {
      flushSave(); setSubject('math3'); await loadDBAsync();
      Object.keys(subjectList()).forEach(s => localStorage.removeItem(s + '_formula_srs_v1'));
      const ids = Object.keys(subjectList()).filter(s => s !== 'math3');
      const data = (sid, card, wrong, learned) => {
        const id=subjectList()[sid].DATA.find(f=>!f.archived).id;
        const db={schemaVersion:1,cards:{[id]:{...defaultCard(), ...(card ? {state:'review',due:Date.now()-1000,reps:1,stab:2,fsrsInit:1} : {})}},wrongs:{},settings:{dailyNew:0},custom:{},log:{detail:{},daily:{},studyTime:{}}};
        subjectList()[sid].DATA.forEach(f=>{if(!db.cards[f.id])db.cards[f.id]=defaultCard();});
        if (wrong) db.wrongs.fixture={...defaultWrongCard(),state:'review',due:Date.now()-1000,q:'测试错题',a:'测试答案'};
        if (learned) db.log.detail[todayStr()]={[id]:1};
        return db;
      };
      DB=data('math3',mode==='both'||mode==='learn',mode==='wrong'||mode==='both',mode!=='empty');saveDB();flushSave();
      if(mode==='others') ids.slice(0,10).forEach((sid,i)=>localStorage.setItem(sid+'_formula_srs_v1',JSON.stringify(data(sid,i!==0,i===0,false))));
      currentView='home';currentModule='cards';renderApp();
      return ids;
    },
    info(){return {subject:currentSubjectId,view:currentView,module:currentModule,ready:dbReadyForCurrent(),wrong:!!DB.wrongs.fixture};},
    home(){currentView='home';renderApp();},
    study(){DB.settings.dailyNew=10;currentView='learn';currentModule='cards';buildSession(0);renderApp();}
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
  // 部分 Windows 沙箱临时目录包含特殊字符，Chromium 的 CacheStorage 会在其中报内部错误。
  // 探针配置仍与用户浏览器隔离，放在工作区的临时目录以真实验证离线缓存。
  const profileRoot=path.join(ROOT,'backup','scratch');
  fs.mkdirSync(profileRoot,{recursive:true});
  const profile=fs.mkdtempSync(path.join(profileRoot,'athena-home-ui-'));
  const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});
  let cdp,checks=0;const ok=(v,label)=>{assert.ok(v,label);console.log('PASS '+label);checks++;};
  try {
    let port;for(let i=0;i<80;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(port)break;}catch{}await sleep(100);}
    assert.ok(port,'浏览器启动失败');const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');
    const poll=async expr=>{for(let i=0;i<160;i++){try{if(await cdp.evalExpr(expr))return;}catch{}await sleep(100);}throw new Error('等待超时：'+expr);};
    const click=async selector=>ok(await cdp.evalExpr(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return false;e.click();return true;})()`),'点击 '+selector);
    const out=path.join(ROOT,LINEAR ? 'backup/scratch/linear-experiment' : 'backup/scratch/home-today-2026-12-12');fs.mkdirSync(out,{recursive:true});
    const primaryContrast = `(()=>{
      const e=document.querySelector('.home-task-button.is-primary');if(!e)return 0;
      const c=getComputedStyle(e),parse=x=>(x.match(/[0-9.]+/g)||[]).slice(0,3).map(Number);
      const lum=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
      const a=lum(parse(c.color)),b=lum(parse(c.backgroundColor));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    })()`;

    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cdp.send('Page.navigate',{url});
    await poll("!!(window.__homeCheck&&document.querySelector('.home-wrap'))");
    ok(await cdp.evalExpr("document.documentElement.dataset.ui==='linear'&&!!document.querySelector('.today-workspace')"),'不带参数时默认使用新界面');
    const outlook = await cdp.evalExpr('window.__homeCheck.sampleOutlook()');
    ok(outlook.includes('新增到期 2 张')&&outlook.includes('到期 1')&&outlook.includes('薄弱 1'),'七日负载排除已到期和第八天，重学单独归为薄弱');
    const week = await cdp.evalExpr('window.__homeCheck.sampleWeek()');
    ok(week[3].includes('12 次') && week[3].includes('合计 23 次'),'七周跨月边界无遗漏或重复');
    ok(week[0].includes('今天 4 次') && week[0].includes('合计 12 次') && week[1]==='50%' && week[2].includes('3 分钟'),'七日图按本地日期汇总评分与前台时长，柱高按峰值归一');
    const manifest = await cdp.evalExpr("(async()=>{const link=document.querySelector('link[rel=manifest]');const m=await(await fetch(link.href)).json();return {href:link.href,start:new URL(m.start_url,link.href).searchParams.get('ui'),display:m.display}})()");
    ok(manifest.href.includes('manifest.webmanifest')&&!manifest.start&&manifest.display==='standalone','主屏幕使用默认启动地址');
    for (const query of ['?ui=linear','?ui=classic']) {
      await cdp.send('Page.navigate',{url:url+query});await poll('location.search==='+JSON.stringify(query)+"&&!!(window.__homeCheck&&document.querySelector('.today-workspace'))");
      ok(await cdp.evalExpr("document.documentElement.dataset.ui==='linear'"),'旧网址 '+query+' 仍进入新界面');
    }
    await cdp.send('Page.navigate',{url});await poll("!location.search&&!!(window.__homeCheck&&document.querySelector('.today-workspace'))");
    await cdp.evalExpr("localStorage.setItem('athena_mile_v1',JSON.stringify({hits:[{defId:'mile_v3_garden',at:123,note:''}]}));delete window.__mileData;window.__homeCheck.home()");
    await click('.today-milestone');
    ok(await cdp.evalExpr("window.__homeCheck.info().view==='mile'&&!!document.querySelector('.mile-wrap')"),'首页成就可直达里程碑');
    await cdp.evalExpr("window.alert=(text)=>window.__examGiftText=text;[...document.querySelectorAll('.mile-locked button')].find(b=>b.textContent==='打开来信').click()");
    ok(await cdp.evalExpr("window.__examGiftText.includes('2026 年 12 月 18 日')&&JSON.parse(localStorage.getItem('athena_mile_v1')).hits.some(h=>h.defId==='mile_v3_exam')"),'考研来信可解锁专属成就');
    await cdp.evalExpr('window.__homeCheck.home()');
    await cdp.evalExpr("window.__homeCheck.seed('wrong')");
    ok(await cdp.evalExpr("document.querySelector('.home-hero-summary').textContent.includes("+JSON.stringify(LINEAR ? '错题待重做 1 道' : '错题待重做 1 张')+")&&!document.querySelector('.home-all-clear')"),'只有错题到期时显示任务且不误报完成');
    ok(await cdp.evalExpr(primaryContrast)>=4.5,'浅色主按钮文字对比度达 4.5:1');
    await click('[data-home-subject="math3"][data-home-task="wrong"]');
    ok(await cdp.evalExpr("window.__homeCheck.info().view==='wrong'&&window.__homeCheck.info().module==='wrong'"),'当前科错题入口进入错题模块');
    await cdp.evalExpr('window.__homeCheck.home()');
    if (LINEAR) {
      ok(await cdp.evalExpr("document.querySelector('.today-hero .is-primary').textContent==='去重做'&&!!document.querySelector('.today-hero [data-home-task=learn]')"),'仅错题到期时优先重做并保留学习入口');
      ok(await cdp.evalExpr("!document.querySelector('.today-subjects').open"),'全部学科默认收起');
      await cdp.evalExpr("document.querySelector('.today-subjects').open=true");
    }
    await click('.home-card.current');
    ok(await cdp.evalExpr("window.__homeCheck.info().view==='learn'&&window.__homeCheck.info().module==='cards'&&document.querySelector('.dock-btn.active[data-shell=cards]')"),'首页当前学科入口同时切换页面和导航');
    for (const [entry, view, shell] of [['learn','learn','cards'],['quiz','quiz','cards'],['bank','bank','cards'],['wrong','wrong','wrong'],['network','network','more'],['statistics','statistics','more']].filter(x => !LINEAR || ['quiz','bank'].includes(x[0]))) {
      await cdp.evalExpr('window.__homeCheck.home()');
      await click('[data-home-entry="'+entry+'"]');
      await poll('window.__homeCheck.info().view==='+JSON.stringify(view));
      const selector = shell === 'more' ? '#menuToggle.is-current' : '.dock-btn.active[data-shell='+shell+']';
      ok(await cdp.evalExpr('!!document.querySelector('+JSON.stringify(selector)+')'), '入口 '+entry+' 与底栏选中状态一致');
      if (['bank','wrong','statistics'].includes(entry)) {
        await sleep(180);
        ok(await cdp.evalExpr('document.documentElement.scrollWidth<=innerWidth'),'移动端 '+entry+' 页面没有横向溢出');
        const viewShot=await cdp.send('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(out,'view-'+entry+'-mobile.png'),Buffer.from(viewShot.data,'base64'));
      }

      if (entry === 'network') {
        await click('#menuToggle');
        ok(await cdp.evalExpr("document.getElementById('drawer').classList.contains('open')"),'移动端更多入口打开完整导航');
        await click('#drawerBackdrop');
      }

    }

    await cdp.evalExpr("window.__homeCheck.seed('wrong')");
    if (LINEAR) {
      ok(await cdp.evalExpr("!document.querySelector('.home-quote')&&!document.querySelector('[data-home-entry=learn]')"),'实验首页移除每日精选与重复入口');
      ok(await cdp.evalExpr("!!document.querySelector('[data-home-subject=math3][data-home-task=learn]')&&!!document.querySelector('[data-home-subject=math3][data-home-task=wrong]')"),'只有错题到期时仍能直接学习新卡');
      await click('[data-home-subject="math3"][data-home-task="learn"]');
      ok(await cdp.evalExpr("window.__homeCheck.info().view==='learn'&&window.__homeCheck.info().module==='cards'"),'主任务的学习入口可用');
    } else {
      await click('.home-quote');
      await poll("window.__homeCheck.info().view==='browse'&&window.__homeCheck.info().ready");
      ok(await cdp.evalExpr("window.__homeCheck.info().module==='cards'&&!!document.querySelector('.browse-item [data-action=btoggle]')&&!!document.querySelector('.dock-btn.active[data-shell=cards]')"),'每日精选跨学科跳转浏览并同步导航');
    }
    await cdp.evalExpr("window.__homeCheck.seed('both')");
    ok(await cdp.evalExpr("!!document.querySelector('[data-home-subject=math3][data-home-task=learn]')&&!!document.querySelector('[data-home-subject=math3][data-home-task=wrong]')"),'当前科知识卡与错题分别提供入口');
    if (LINEAR) ok(await cdp.evalExpr("document.querySelector('.today-hero .is-primary').textContent==='开始学习'&&document.querySelector('.today-hero-secondary').textContent.includes('1 道错题')"),'两种任务均到期时以卡片为主并显示错题数量');
    if (LINEAR) {
      await cdp.evalExpr("window.__homeCheck.seed('learn')");
      ok(await cdp.evalExpr("document.querySelector('.today-task-title').textContent.includes('1 张知识卡待复习')&&document.querySelector('.today-hero .is-primary').textContent==='开始学习'&&!document.querySelector('.today-hero-secondary')"),'仅知识卡到期时突出学习入口');
      await cdp.evalExpr("window.__homeCheck.seed('empty')");
      ok(await cdp.evalExpr("document.querySelector('.today-task-title').textContent==='暂无到期任务'&&!document.querySelector('.home-all-clear')&&!!document.querySelector('[data-home-task=learn]')"),'未学习且无到期任务不误报今日完成');
    }
    const ids=await cdp.evalExpr("window.__homeCheck.seed('others')");
    ok(await cdp.evalExpr("document.querySelectorAll('.home-due-row').length===10"),'超过八个待学习科目时全部显示');
    ok(await cdp.evalExpr("!document.querySelector('.home-all-clear')"),'其他科仍有待办时不显示全部完成');
    ok(await cdp.evalExpr('document.documentElement.scrollWidth<=390'),'390 像素视口没有横向溢出');
    await cdp.evalExpr("Promise.all(document.querySelector('.home-wrap').getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<600).map(a=>a.finished.catch(()=>{})))");
    if (LINEAR) ok(await cdp.evalExpr("[...document.querySelectorAll('.today-count')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})"),'跨科任务入口触控区至少 44 像素');
    for (const width of [320, 360, 375, 430]) {
      await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
      ok(await cdp.evalExpr('document.documentElement.scrollWidth<=innerWidth'),width+' 像素首页没有横向溢出');
      if (LINEAR) ok(await cdp.evalExpr("[...document.querySelectorAll('.home-shortcut')].every(e=>e.scrollWidth<=e.clientWidth+1)"),width+' 像素首页工具标签不溢出');
    }
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});

    await sleep(500);let shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'home-mobile.png'),Buffer.from(shot.data,'base64'));
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'home-desktop.png'),Buffer.from(shot.data,'base64'));
    await cdp.evalExpr('window.scrollTo(0, 500)');await sleep(120);
    ok(await cdp.evalExpr("(()=>{const h=document.querySelector('header').getBoundingClientRect(),s=document.querySelector('.sidebar').getBoundingClientRect();return Math.abs(h.top)<2&&Math.abs(s.top)<2})()"),'桌面滚动时顶栏与侧栏保持可见');
    await cdp.evalExpr('window.scrollTo(0, 0)');
    await cdp.evalExpr("document.documentElement.setAttribute('data-theme','dark')");
    await sleep(220);
    ok(await cdp.evalExpr("document.documentElement.scrollWidth<=1440&&getComputedStyle(document.querySelector('.home-hero')).color!==getComputedStyle(document.querySelector('.home-hero')).backgroundColor"),'深色主题下首页可显示且无横向溢出');
    ok(await cdp.evalExpr(primaryContrast)>=4.5,'深色主按钮文字对比度达 4.5:1');
    shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'home-dark-desktop.png'),Buffer.from(shot.data,'base64'));
    await click(`[data-home-subject="${ids[0]}"][data-home-task="wrong"]`);
    await poll(`window.__homeCheck.info().subject===${JSON.stringify(ids[0])}&&window.__homeCheck.info().view==='wrong'&&window.__homeCheck.info().ready`);
    ok(await cdp.evalExpr('window.__homeCheck.info().wrong'),'跨科错题入口加载目标科错题');
    await cdp.evalExpr('window.__homeCheck.home()');await click(`[data-home-subject="${ids[9]}"][data-home-task="learn"]`);
    await poll(`window.__homeCheck.info().subject===${JSON.stringify(ids[9])}&&window.__homeCheck.info().view==='learn'&&window.__homeCheck.info().ready`);
    ok(await cdp.evalExpr("window.__homeCheck.info().module==='cards'"),'跨科知识卡入口进入目标科学习页');
    await cdp.evalExpr("window.__homeCheck.seed('clear')");
    ok(await cdp.evalExpr("!!document.querySelector('.home-all-clear')&&!document.querySelector('.home-due-row')"),'所有到期任务完成后显示完成提示和空状态');
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await cdp.evalExpr("document.documentElement.setAttribute('data-theme','light')");
    await cdp.evalExpr('window.__homeCheck.study()');
    await poll("!!document.querySelector('.learn-wrap .card > .front')");
    await poll("!!document.querySelector('.stats-track .stat')");
    await sleep(120);
    ok(await cdp.evalExpr(LINEAR ? "document.querySelector('.stats-bar').getBoundingClientRect().height<=76&&!document.querySelector('.stats-bar-config')" : "!!document.querySelector('.stats-bar-config')"),'手机数据条紧凑并保留正确的设置入口');
    ok(await cdp.evalExpr("[...document.querySelectorAll('.stats-track .stat')].every(x=>x.querySelector('.stat-icon svg')&&x.querySelector('.stat-label')&&x.querySelector('.stat-value')&&x.getAttribute('aria-label')===x.title)"),'数据项保留图标、名称、数值及完整读屏说明');
    ok(await cdp.evalExpr("getComputedStyle(document.querySelector('.stats-scroll-next')).display==='none'&&document.querySelectorAll('.dock-btn').length===4"),'手机隐藏数据滚动按钮，底栏只保留四个入口');
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:800,height:844,deviceScaleFactor:1,mobile:false});
    await poll("!document.querySelector('.stats-scroll-next').hidden");
    await click('.stats-scroll-next'); await sleep(450);
    ok(await cdp.evalExpr("document.querySelector('.stats-track').scrollLeft>0"),'更多数据按钮能滚动数据条');
    if (LINEAR) await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    ok(await cdp.evalExpr(LINEAR ? "!!document.querySelector('.learn-more-menu [data-action=statstagcfg]')" : "!!document.querySelector('.stats-bar-config')"),'滚动后设置入口保持可用');

    await click('.controls [data-action="reveal"]');
    await poll("!!document.querySelector('.learn-wrap .card > .back:not(.hidden)')");
    const aligned = `(()=>{const f=document.querySelector('.learn-wrap .card > .front').getBoundingClientRect(),b=document.querySelector('.learn-wrap .card > .back').getBoundingClientRect();return Math.abs(f.left-b.left)<1&&Math.abs(f.right-b.right)<1})()`;
    ok(await cdp.evalExpr(aligned),'手机端题面与答案共用内容宽度');
    ok(await cdp.evalExpr("(()=>{const p=document.querySelector('.front .ans-para:not(.ans-label-row):not(.ans-list)');return !p||getComputedStyle(p).textIndent==='0px'})()"),'题面普通段落顶格对齐');
    await sleep(220);
    ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.rating:not(.hidden)'),d=document.querySelector('.dock');if(!r||!d)return false;return r.getBoundingClientRect().bottom<=d.getBoundingClientRect().top+1})()"),'手机端评分栏不遮挡底栏');
    for (const width of [320, 390]) {
      await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
      ok(await cdp.evalExpr("[...document.querySelectorAll('.rating:not(.hidden) .btn.rate')].every(b=>b.scrollWidth<=b.clientWidth+1)"),width+' 像素评分文字不溢出');
    }
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});

    await cdp.send('Emulation.setDeviceMetricsOverride',{width:744,height:1024,deviceScaleFactor:1,mobile:true});
    await sleep(100);
    ok(await cdp.evalExpr("(()=>{const r=document.querySelector('.rating:not(.hidden)'),d=document.querySelector('.dock');return r&&d&&r.getBoundingClientRect().bottom<=d.getBoundingClientRect().top+1})()"),'平板竖屏评分栏不遮挡底栏');
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'learn-mobile.png'),Buffer.from(shot.data,'base64'));
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    ok(await cdp.evalExpr(aligned),'桌面端题面与答案共用内容宽度');
    shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'learn-desktop.png'),Buffer.from(shot.data,'base64'));
    if (LINEAR) {
      const realClick = async selector => {
        const p = await cdp.evalExpr(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,hit:e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}})()`);
        assert.ok(p.hit, selector + ' 被其他元素遮挡');
        await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});
        await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});
      };
      await realClick('#sidebarCollapse');
      ok(await cdp.evalExpr("(()=>{const s=document.querySelector('#sidebar'),b=document.querySelector('#sidebarCollapse');return s.getBoundingClientRect().width<=72&&b.getAttribute('aria-expanded')==='false'&&b.title==='展开侧边栏'&&[...s.querySelectorAll('.sidebar-btn')].every(x=>x.title)})()"),'实际点击收起侧栏，图标保留提示与无障碍名称');
      ok(await cdp.evalExpr("document.querySelector('.rating').getBoundingClientRect().left>=document.querySelector('#sidebar').getBoundingClientRect().right-1"),'桌面评分栏不遮住收起的侧边栏');
      shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'learn-collapsed-desktop.png'),Buffer.from(shot.data,'base64'));
      await realClick('#sidebar [data-shell=wrong]');
      ok(await cdp.evalExpr("window.__homeCheck.info().module==='wrong'&&!!document.querySelector('#sidebar [data-shell=wrong].active')"),'收起状态的导航图标可使用且保持选中');
      await cdp.send('Page.navigate',{url});await poll("!!(window.__homeCheck&&document.querySelector('.home-wrap'))");
      ok(await cdp.evalExpr("document.documentElement.dataset.sidebar==='collapsed'&&document.querySelector('#sidebarCollapse').getAttribute('aria-expanded')==='false'"),'刷新后侧栏收起状态保留');
      await realClick('#sidebarCollapse');
      ok(await cdp.evalExpr("!document.documentElement.dataset.sidebar&&document.querySelector('#sidebarCollapse').getAttribute('aria-expanded')==='true'&&document.querySelector('#sidebar').getBoundingClientRect().width>=200"),'可重新展开侧栏');
      ok(await cdp.evalExpr("JSON.parse(localStorage.getItem('athena_appearance_v1')).sidebarCollapsed===false"),'侧栏状态写入既有全局外观偏好');
      await cdp.send('Emulation.setDeviceMetricsOverride',{width:900,height:900,deviceScaleFactor:1,mobile:false}); await sleep(120);
      ok(await cdp.evalExpr("document.querySelector('#sidebar').getBoundingClientRect().width<=68&&!JSON.parse(localStorage.getItem('athena_appearance_v1')).sidebarCollapsed"),'中屏自动收起侧栏不覆盖偏好');
      await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false}); await sleep(120);
      ok(await cdp.evalExpr("document.querySelector('#sidebar').getBoundingClientRect().width>=200"),'回到宽屏恢复侧栏偏好');
      await realClick('#workspaceCommand'); await poll("!!document.querySelector('.cmd-input')");
      await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      ok(await cdp.evalExpr("!document.querySelector('.cmd-palette')&&document.activeElement.id==='workspaceCommand'"),'命令面板 Escape 关闭并恢复焦点');
    }
    if (LINEAR) {
      // 主页面通常在 load 后注册；探针主动等待，避免慢速环境下检查早于 load。
      const workerReady = await cdp.evalExpr("Promise.race([navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).then(() => navigator.serviceWorker.ready).then(() => true),new Promise(r=>setTimeout(()=>r(false),20000))])");
      if (!workerReady) {
        const workerState = await cdp.evalExpr("navigator.serviceWorker.getRegistration().then(r=>({installing:r?.installing?.state,waiting:r?.waiting?.state,active:r?.active?.state,controller:!!navigator.serviceWorker.controller}))");
        throw new Error('离线服务启动超时：' + JSON.stringify(workerState));
      }
      await poll("!!navigator.serviceWorker.controller");
      await poll("caches.match('./linear-preview.css').then(Boolean)");
      await poll("caches.match('./manifest-linear.webmanifest').then(Boolean)");
      await poll("caches.match('./data/subject-guides.js').then(Boolean)");
      await poll("caches.match('./data/app-help.js').then(Boolean)");
      await poll("caches.match('./assets/empty-focus-tree.png').then(Boolean)");
      await poll("caches.match('./assets/empty-help-search.png').then(Boolean)");
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
      await cdp.send('Page.navigate',{url});
      await poll("!!(window.__homeCheck&&document.querySelector('.home-wrap'))");
      ok(await cdp.evalExpr("document.documentElement.dataset.ui==='linear'&&getComputedStyle(document.documentElement).getPropertyValue('--linear-rail').trim()!==''"),'离线重新打开后新界面与样式仍可用');
      ok(await cdp.evalExpr("!!window.ATHENA_GUIDES?.subjects?.math3&&window.ATHENA_HELP?.topics?.some(t=>t.id==='help-start')"),'离线时学科向导与帮助数据均可用');
      ok(await cdp.evalExpr("Promise.all(['empty-focus-tree.png','empty-help-search.png'].map(n=>fetch('./assets/'+n).then(r=>r.ok&&r.headers.get('content-type').includes('image/')))).then(rs=>rs.every(Boolean))"),'两张新增空状态插画可离线加载');
      ok(await cdp.evalExpr("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json()).then(m=>!new URL(m.start_url,location.href).searchParams.has('ui'))"),'离线时默认主屏幕启动清单可用');
      ok(await cdp.evalExpr("fetch('./manifest-linear.webmanifest').then(r=>r.json()).then(m=>new URL(m.start_url,location.href).searchParams.get('ui')==='linear'&&m.id==='./index.html?ui=linear')"),'旧主屏幕应用的启动地址和标识仍可离线使用');
      await cdp.send('Network.emulateNetworkConditions', {offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
    }
    console.log(`首页界面检查：${checks} 项通过。`);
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
    if (path.dirname(path.resolve(profile)) === path.resolve(profileRoot) && path.basename(profile).startsWith('athena-home-ui-')) {
      for (let attempt = 0; attempt < 10; attempt++) {
        try { fs.rmSync(profile, { recursive: true, force: true }); break; }
        catch (error) { if (attempt === 9) console.warn('无法清理临时浏览器目录：' + profile); else await sleep(250); }
      }
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
