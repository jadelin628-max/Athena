#!/usr/bin/env node
/* 自测真实界面检查：零 npm 依赖，临时独立浏览器配置，不读写用户浏览器。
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
  const probe = `window.__quizCheck = {
    seedRepair() {
      const c=card('ext06');
      Object.assign(c,{state:'review',due:Date.now()+7*DAY,lastR:Date.now()-3*DAY,stab:5,diff:5,fsrsInit:1,reps:3,ivl:10});
      activateCard('ext06');
      saveDB(); flushSave();
      return JSON.stringify(c);
    },
    repairState() {
      return {current:deck[pos], copies:deck.slice(frontier).filter(id=>id==='ext06').length,
        pending:repairRead().map(row=>row.id), focus:queueIds(activeQueueRead(),currentSubjectId),
        record:JSON.stringify(card('ext06')), reviewed:repairReviewed('ext06',Date.now())};
    },
    info() { return {quiz, wrongs:DB.wrongs, rows:homeSubjectRows(), allclear:mileCollectSnapshot(Date.now()).learn.allClearToday}; }, oldClear(){mileSave({hits:[{id:'fixture',defId:'mile_learn_allclear',at:Date.now()}]});renderApp();} };`;
  const product = buildProduct().replace(/\}\)\(\);\s*$/, probe + '\n})();');
  assert.ok(product.includes('window.__quizCheck'), '测试钩子必须仅注入探针服务的产物');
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
      if (rel === 'data/bank_math3.js') { setTimeout(() => fs.createReadStream(file).pipe(res), 500); return; }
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
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'athena-flow-ui-'));const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});let cdp,checks=0;
 const ok=(v,label)=>{assert.ok(v,label);console.log('PASS '+label);checks++;};
 try{
  let port;for(let i=0;i<80;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(port)break;}catch{}await sleep(100)}assert.ok(port);
  const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Network.enable');await cdp.send('Network.setBypassServiceWorker',{bypass:true});await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  const poll=async expr=>{for(let i=0;i<160;i++){try{if(await cdp.evalExpr(expr))return}catch{}await sleep(100)}throw new Error('等待超时：'+expr)};
  const click=async selector=>ok(await cdp.evalExpr(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return false;e.click();return true})()`),'点击 '+selector);
  const clickText=async label=>ok(await cdp.evalExpr(`(()=>{const e=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!e)return false;e.click();return true})()`),'点击 '+label);
  const load=async()=>{await cdp.send('Page.navigate',{url});await poll("!!(window.__quizCheck&&document.querySelector('.home-wrap'))")};
  const homeStart=LINEAR ? '[data-home-subject="math3"][data-home-task="learn"]' : '.home-hero-actions button';
  await load();ok(await cdp.evalExpr(`document.querySelector(${JSON.stringify(homeStart)}).textContent==='开始学习'`),'新学科显示开始学习');
  await click(homeStart);await click('[data-action="reveal"]');await click('[data-action="rate"][data-arg="2"]');
  await click('[data-action="undo"]');await click('[data-action="nav"][data-arg="home"]');
  ok(await cdp.evalExpr("window.__quizCheck.info().rows.find(r=>r.sid==='math3').learned===0&&!document.querySelector('.home-all-clear')"),'撤销唯一评分后不会误记今日已学');
  await click(homeStart);await click('[data-action="reveal"]');await click('[data-action="rate"][data-arg="2"]');
  await click('[data-action="nav"][data-arg="bank"]');await poll("!!document.querySelector('[data-action=bankAddWrong][data-arg=m3-2026-1]')");
  await click('[data-action="bankAddWrong"][data-arg="m3-2026-1"]');await load();
  await click('[data-shell="wrong"]');
  ok(await cdp.evalExpr("document.querySelector('#app').textContent.includes('正在加载题库中的错题内容')"),'慢速加载时先等待完整题面');
  await poll("!!document.querySelector('[data-action=nav][data-arg=wrongQuiz]')");await click('[data-action="nav"][data-arg="wrongQuiz"]');
  await poll("document.querySelector('.quiz-config')?.textContent.includes('导数公式')");
  ok(await cdp.evalExpr("![...document.querySelectorAll('.quiz-cfg-chips button')].some(b=>b.textContent==='未关联')"),'题库关联进入错题自测筛选');
  await click('[data-action="qstart"]');await poll("document.querySelectorAll('.quiz-wrap .wrong-options .bank-option').length===4");
  ok(await cdp.evalExpr("!document.querySelector('.quiz-wrap .wrong-options .is-answer')"),'题面含四项且不提前标出答案');
  await click('[data-action="qreveal"]');ok(await cdp.evalExpr("document.querySelectorAll('.quiz-wrap .wrong-options .is-answer').length===1"),'翻面后才标出正确选项');
  await click('[data-action="qwrate"][data-arg="0"]');ok(await cdp.evalExpr("!!document.querySelector('[data-action=qwpick][data-arg=ext06]')"),'自测可选源题相关知识点');
  const repairState=()=>cdp.evalExpr("window.__quizCheck.repairState()");
  const original=await cdp.evalExpr("window.__quizCheck.seedRepair()");
  await click('[data-action="qwpick"][data-arg="ext06"]');await click('[data-action="qnext"]');await click('[data-action="qreveal"]');await click('[data-action="qwrate"][data-arg="3"]');await click('[data-action="qnext"]');
  ok(await cdp.evalExpr("document.querySelector('.quiz-wrap').textContent.includes('已提前到期 1 道')&&!document.querySelector('.quiz-wrap').textContent.includes('wp_')"),'报告显示数量且不泄漏内部编号');
  const picked=await repairState();
  ok(picked.record===original && picked.pending.includes('ext06') && picked.focus.includes('ext06'),'错题自测补卡不改未到期卡的记忆，长期重点仍保留');
  await click('[data-action="qstart"]');await click('[data-action="qreveal"]');await click('[data-action="qwrate"][data-arg="0"]');
  await click('[data-action="qnext"]');await click('[data-action="qreveal"]');await click('[data-action="qwrate"][data-arg="3"]');await click('[data-action="qnext"]');
  ok(await cdp.evalExpr("document.querySelector('.quiz-wrap').textContent.includes('已提前到期 0 道 · 已到期或新题 1 道')"),'已到期错题按数量显示且不重复提前');
  await click('[data-action="nav"][data-arg="home"]');ok(await cdp.evalExpr("!!document.querySelector('[data-home-task=wrong]')&&!document.querySelector('.home-all-clear')&&!window.__quizCheck.info().allclear&&!(document.querySelector('.home-milestone')?.textContent||'').includes('今日功成')"),'到期错题阻止完成提示和里程碑判定');
  await cdp.evalExpr('window.__quizCheck.oldClear()');
  ok(await cdp.evalExpr("!(document.querySelector('.home-milestone')?.textContent||'').includes('今日功成')"),'已有完成里程碑不会遮盖当前待做错题');
  await click('[data-home-task="wrong"]');await poll("document.querySelectorAll('.wrong-options .bank-option').length===4");
  ok(await cdp.evalExpr("!document.querySelector('.wrong-options .is-answer')"),'错题重做翻面前不标记正确选项');
  await click('[data-action="wreveal"]');await click('[data-action="wretry"]');await click('[data-action="wconfirm"]');
  ok(await cdp.evalExpr("[...document.querySelectorAll('.wrong-link-chips button')].some(b=>b.textContent.includes('凹凸性、拐点与渐近线'))"),'错题重做优先给出源题知识点供选择');
  await click('[data-shell="act"]');await clickText('＋ 新链');await clickText('创建主链');
  ok(await cdp.evalExpr("document.querySelector('.focus-chain-chips .active')?.textContent.includes('主链')"),'创建主链后自动选中新链');
  await click('[data-shell="settings"]');
  ok(await cdp.evalExpr("!document.querySelector('.construct-mode-seg')"),'没有重复的学习模式开关');
  await click('[data-shell="cards"]');
  await click('[data-action="nav"][data-arg="learn"]');
  ok(await cdp.evalExpr("!!document.querySelector('.knowledge-card-view .front[data-tex]')"),'统一学习题面通过公式渲染器输出');
  if(await cdp.evalExpr("!!document.querySelector('[data-action=gofront]')")) await click('[data-action=gofront]');
  const beforeRating=await repairState();
  assert.deepEqual(JSON.parse(beforeRating.record),JSON.parse(original));
  assert.equal(beforeRating.copies,1);
  assert.equal(beforeRating.current,'ext06');
  ok(beforeRating.current==='ext06' && beforeRating.copies===1 && beforeRating.record===original,'提前补卡只出现一次且答前不改记录');
  await click('[data-action="reveal"]');await click('[data-action="rate"][data-arg="2"]');
  const rated=await repairState();
  ok(rated.reviewed && rated.record!==original && !rated.pending.length && rated.focus.includes('ext06'),'独立评分只移出临时补卡');
  await click('[data-action="undo"]');
  const undone=await repairState();
  ok(!undone.reviewed && undone.pending.includes('ext06') && undone.current==='ext06' && undone.copies===1,'撤销恢复临时补卡一次');
  await click('[data-shell="principle"]');
  ok(await cdp.evalExpr("![...document.querySelectorAll('.kb-item')].some(b=>b.textContent==='学习会话：三条队列怎么合成一条')"),'原理页不再混入应用使用说明');
  await click('[data-shell="appHelp"]');
  ok(await cdp.evalExpr("(()=>{const s=document.querySelector('.app-help-directory');const o=[...s.options].find(x=>x.textContent==='学习会话：三条队列怎么合成一条');if(!o)return false;s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return true})()"),'通过下拉目录选择学习会话帮助');
  ok(await cdp.evalExpr("document.querySelector('.app-help-detail').textContent.includes('重点队列')&&[...document.querySelectorAll('.app-help-actions button')].every(b=>b.textContent.trim())"),'帮助导航包含学习机制与可用入口');
  ok(await cdp.evalExpr('document.documentElement.scrollWidth<=390'),'移动宽度无横向溢出');console.log(`题库到错题闭环：${checks} 项通过。`);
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
    if (path.dirname(path.resolve(profile)) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('athena-flow-ui-')) {
      for (let attempt = 0; attempt < 10; attempt++) {
        try { fs.rmSync(profile, { recursive: true, force: true }); break; }
        catch (error) { if (attempt === 9) console.warn('无法清理临时浏览器目录：' + profile); else await sleep(250); }
      }
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
