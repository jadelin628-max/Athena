#!/usr/bin/env node
// T196 试点 UI 端到端（headless Chrome + CDP，零依赖）
//   ① 知识卡：题面就是正面问句 → 独立回忆 → 翻面一次看全答案正文（自由回忆是唯一提取方式）
//   ② 错题：关联知识点在独立尝试前隐藏 → 显示解析 → 遮住重提取 → 核对 → 独立自选补卡 → 三档错因评分
//   重点队列总数与剩余数 / 统计条 / 界面与外观设置 / 建构路径
// 用法：npm run check-pilot-ui（Node ≥22，需 Chrome/Edge）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildProduct } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// 重点队列按 relSig 自动重算：fixture 必须带上当前精简表签名，否则预置队列会覆盖探针卡。
const LINK_LITE = (() => {
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/link_candidates.js'), 'utf8'), sb);
  return sb.window.LINK_CANDIDATES;
})();
const REL_SIG = Object.fromEntries(Object.entries(LINK_LITE.subjects).map(([sid, m]) => [sid, m.relSig]));
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf'
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (!cond) fail++; };

function startServer() {
  // app.js 由 src 现场拼接：试点始终测当前源码的 UI，不受构建产物滞后影响。
  const liveApp = buildProduct();
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      if (rel === 'app.js') {
        res.writeHead(200, { 'Content-Type': MIME['.js'] });
        res.end(liveApp);
        return;
      }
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
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' :: ' + expr.slice(0, 80));
    return r.result.value;
  }
}

const SNAP = `(function(){var q=function(s){return document.querySelector(s);};var hid=function(s){var e=q(s);return e?e.classList.contains('hidden'):null;};return {
  hintActions:document.querySelectorAll('[data-action="hint"]').length,
  ladderBoxes:document.querySelectorAll('.hint-ladder').length,
  whintActions:document.querySelectorAll('[data-action="whint"]').length,
  wrongStepRows:document.querySelectorAll('.wrong-steps, .wrong-step-row').length,
  activeBadge:(q('.active-queue-badge')||{}).textContent||'',
  queueBtn:(q('.queue-toggle-btn')||{}).textContent||'',
  viewBadge:(q('.question-view-badge')||{}).textContent||'',
  frontText:(q('.front')||{}).textContent||'',
  backText:(q('.back')||{}).textContent||'',
  choiceBtns:document.querySelectorAll('.question-choices .q-choice').length,
  choiceBoxHid:hid('.question-choices'),
  moduleBlocks:document.querySelectorAll('.back .struct-module, .back .struct-module-label, .back .struct-module-item, .struct-editor-row, .struct-editor-spare').length,
  backHid:hid('.back'), relHid:hid('.rel-box'),
  ratingHid:hid('.rating'), controlsHid:hid('.controls'),
  retry:(function(){var e=q('.retry-controls [data-action]');return e?e.getAttribute('data-action'):'';})(),
  verdictOk:!!q('[data-action="wok"]'), verdictBad:!!q('[data-action="wretry"]'),
  linkChips:document.querySelectorAll('.wrong-link-chip').length,
  pickedChips:document.querySelectorAll('.wrong-link-chip.picked').length,
  rateBtns:document.querySelectorAll('.rating [data-action="wrate"]').length,
  cardBtns:document.querySelectorAll('.rating [data-action="rate"]').length,
  pickStage:!!q('#wrong-pick-stage'), pickSearch:!!q('.wrong-link-search'),
  pickNext:!!q('[data-action="wpicknext"]'),
  pickSummary:(q('.wrong-pick-summary')||{}).textContent||'',
  statsTags:(function(){var a=document.querySelectorAll('.stats-bar .stat'),r=[];for(var i=0;i<a.length;i++)r.push(a[i].textContent||'');return r.join('|');})(),
  statsCfg:!!q('.learn-more [data-action="statstagcfg"]'),
  rawTex:(function(){var b=q('.back');return b?(b.textContent||'').indexOf('$')>=0:false;})(),
  badgeCfgTab:(function(){var a=document.querySelectorAll('.settings-wrap > .chips .chip'),r=[];for(var i=0;i<a.length;i++)r.push(a[i].textContent||'');return r.join('|');})()
};})()`;
// 答案区与数据里的 back 正文逐字对拍：去掉公式与空白后，中文长片段应能在渲染文本里找到。
const ANSWER_BODY = `(function(){
  var b=document.querySelector('.back'); if(!b) return {ok:false,segs:0,hit:0,len:0};
  var shown=(b.textContent||'').replace(/\\s+/g,'');
  var d=(window.SUBJECTS&&window.SUBJECTS.math3&&window.SUBJECTS.math3.DATA)||[];
  var raw=''; for(var i=0;i<d.length;i++){if(d[i].id==='lim08'){raw=String(d[i].back);break;}}
  var plain=raw.replace(/\\$\\$[\\s\\S]*?\\$\\$/g,'').replace(/\\$[^$]*\\$/g,'').replace(/\\s+/g,'');
  var segs=plain.split(/[。；;：:，,、]/).filter(function(x){return x.length>=8;});
  var hit=segs.filter(function(x){return shown.indexOf(x)>=0;});
  // 只讲一条公式的卡没有中文长片段：此时只要求答案区真有内容、且不是旧模块标签
  var ok=segs.length?hit.length>0:shown.length>0;
  return {ok:ok,segs:segs.length,hit:hit.length,len:shown.length};
})()`;
const SIGNALS = `(function(){try{var o=JSON.parse(localStorage.getItem('athena_pilot_signals_v1')||'{}');return (o&&Array.isArray(o.list))?o.list:[];}catch(e){return [];}})()`;
const VIEW_STATE = `(function(){try{return JSON.parse(localStorage.getItem('athena_view_state_v1')||'null');}catch(e){return null;}})()`;
const click = (sel) => `(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true;})()`;
const clickNth = (sel, i) => `(function(){var a=document.querySelectorAll(${JSON.stringify(sel)});if(!a[${Number(i)}])return false;a[${Number(i)}].click();return true;})()`;
const READ_CONSTRUCT = `(function(){try{return JSON.parse(localStorage.getItem('athena_construct_v1')||'null');}catch(e){return null;}})()`;
const DAILY = `(function(){try{var d=JSON.parse(localStorage.getItem('math3_formula_srs_v1')||'{}');return JSON.stringify([(d.log&&d.log.daily)||{},(d.log&&d.log.detail)||{}]);}catch(e){return '';}})()`;
// T188 / R6 建构会话界面快照
const CSNAP = `(function(){var q=function(s){return document.querySelector(s);};return {
  path:(q('.construct-path-badge')||{}).textContent||'',
  progress:(q('.construct-progress-badge')||{}).textContent||'',
  phase:(q('.construct-phase-badge')||{}).textContent||'',
  constructing:(q('.constructing-badge')||{}).textContent||'',
  streak:(q('.construct-streak-badge')||{}).textContent||'',
  front:(q('.construct-card .front')||{}).textContent||'',
  stepRows:document.querySelectorAll('.construct-step-row').length,
  whyRows:document.querySelectorAll('.construct-step-why').length,
  masked:document.querySelectorAll('.construct-step-row.masked').length,
  selfInput:!!q('.construct-self-input'),
  refBtn:(q('[data-action="creveal"]')||{}).textContent||'',
  refBtnDisabled:(function(){var b=q('[data-action="creveal"]');return b?b.disabled:null;})(),
  reference:(q('.construct-reference')||{}).textContent||'',
  answer:(q('.construct-answer')||{}).textContent||'',
  choices:document.querySelectorAll('.construct-choice').length,
  choicesHid:(function(){var e=q('.construct-choices');return e?e.classList.contains('hidden'):null;})(),
  cueBtn:!!q('[data-action="ccue"]'),
  correctIdx:(function(){var a=document.querySelectorAll('.construct-choice');for(var i=0;i<a.length;i++){if(a[i].classList.contains('is-correct'))return i;}return -1;})(),
  feedback:(q('.construct-feedback')||{}).textContent||'',
  rating:document.querySelectorAll('.rating').length,
  rateBtns:document.querySelectorAll('[data-action="rate"]').length,
  mastery:(q('.mastery-badge')||{}).textContent||'',
  stars:(q('.star-badge')||{}).textContent||'',
  gradBtn:!!q('[data-action="cgraduate"]'),
  switchBtn:!!q('[data-action="cmode"][data-arg="retrieval"]'),
  constructCard:!!q('.construct-card'),
  viewBadge:(q('.question-view-badge')||{}).textContent||''
};})()`;

async function main() {
  const chrome = CHROME_CANDIDATES.find((p) => p && fs.existsSync(p));
  if (!chrome) { console.error('找不到 Chrome/Edge'); process.exit(2); }
  const srv = await startServer();
  const port = srv.address().port;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-pilot-ui-'));
  const dbgPort = 10100 + Math.floor(Math.random() * 200);
  const chromeProc = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
    '--disable-extensions', '--disable-background-networking',
    `--remote-debugging-port=${dbgPort}`, `--user-data-dir=${profile}`, 'about:blank'
  ], { stdio: 'ignore', windowsHide: true });

  try {
    let target = null;
    for (let i = 0; i < 60; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${dbgPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page && page.webSocketDebuggerUrl) { target = page.webSocketDebuggerUrl; break; }
      } catch (e) { /* not ready */ }
      await sleep(250);
    }
    if (!target) { console.error('无法连接 DevTools'); process.exit(2); }
    const cdp = new CDP(target);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: "window.__errs=[];window.addEventListener('error',function(e){window.__errs.push(String((e&&e.message)||e));});"
        + "window.addEventListener('unhandledrejection',function(e){window.__errs.push('rej:'+String(e&&e.reason));});"
    });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await sleep(1400);

    // fixture：指定 math3，注入两道已到期错题（第一道走完整两阶段，第二道验证「做对直接结束」）
    const wrong = {
      reps: 0, ivl: 1, due: Date.now() - 60000, lapses: 1, grad: 0, step: 0,
      diff: 5, stab: 1, fsrsInit: 1, state: 'review', kind: '错题',
      q: '试点：求 $\\lim_{x\\to 0}\\frac{\\sin x}{x}$',
      a: '① 先判断这是 0/0 型未定式。② 用第一重要极限。③ 代入得极限等于 1。',
      a2: '', src: '试点来源', linked: ['lim01'],
      errType: '', lastSolveMs: 0, hist: [], lastR: 0, ivlR: 0, linkedMastery: 1
    };
    const wrong2 = Object.assign({}, wrong, { q: '试点二：判断 $\\lim_{x\\to\\infty}\\frac{\\sin x}{x}$', linked: ['lim01'] });
    const db = { settings: { importanceThreshold: '0' }, cards: {}, wrongs: { 'pilot-w1': wrong, 'pilot-w2': wrong2 }, log: { daily: {}, detail: {}, revlogs: [] } };
    // 固定队首为 lim08：验证题面就是正面问句、翻面后答案正文一次完整呈现。
    // 重点队列会真的压到待学区最前，因此把自动预置队列显式清空，
    // 让这段探针测的是 lim08 本身，而不是预置的基础性卡。
    const session = { deck: ['lim08', 'lim09'], pos: 0, frontier: 0, pendingAdvance: false, seenAgain: {} };
    const emptyQueue = { v: 1, bySubject: { math3: { seeded: true, seededSig: REL_SIG.math3, items: [] } } };
    await cdp.evalExpr(
      'localStorage.setItem("athena_global_prefs_v1",JSON.stringify({importanceThreshold:"0"}));'
      + "localStorage.setItem('formula_app_subject','math3');"
      + "localStorage.setItem('math3_formula_srs_v1'," + JSON.stringify(JSON.stringify(db)) + ");"
      + "localStorage.setItem('math3_formula_session_v2'," + JSON.stringify(JSON.stringify(session)) + ");"
      + "localStorage.setItem('athena_active_queue_v1'," + JSON.stringify(JSON.stringify(emptyQueue)) + ");"
      + "localStorage.removeItem('athena_pilot_signals_v1'); true"
    );
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    let booted = false;
    for (let i = 0; i < 60; i++) {
      booted = await cdp.evalExpr("(function(){var a=document.getElementById('app');return !!a && a.innerText.length > 40;})()");
      if (booted) break;
      await sleep(250);
    }
    ok(booted, '应用已加载（#app 渲染出内容）');

    // ---------------- ① 知识卡：自由回忆是唯一提取方式 ----------------
    const toLearn = await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    ok(toLearn, '能点「学习」一级 tab');
    await sleep(600);
    let s = await cdp.evalExpr(SNAP);
    ok(s.frontText.length > 6, '卡面题面就是正面问句：' + s.frontText.slice(0, 40));
    ok(s.hintActions === 0 && s.ladderBoxes === 0,
      '没有「展开一级表征线索」按钮，也没有 .hint-ladder DOM');
    ok(s.whintActions === 0 && s.wrongStepRows === 0, '没有 whint 与分步揭示');
    ok(s.choiceBtns === 0 && s.choiceBoxHid === null, '题面不含候选项框架');
    ok(s.viewBadge === '', '单一路径不再展示重复的提取任务徽标');
    ok(s.backHid === true, '翻面前答案区隐藏，先独立回忆');
    const frontExpect = await cdp.evalExpr(
      "(function(){try{var d=(window.SUBJECTS&&window.SUBJECTS.math3&&window.SUBJECTS.math3.DATA)||[];"
      + "for(var i=0;i<d.length;i++){if(d[i].id==='lim08')return String(d[i].front).trim();}return '';}catch(e){return '';}})()"
    );
    ok(frontExpect.length > 6 && s.frontText.replace(/\s+/g, '').indexOf(frontExpect.replace(/\s+/g, '')) >= 0,
      '题面与数据里的正面问句逐字一致：' + frontExpect.slice(0, 30));
    ok(!/下列哪一项|下面哪一句|说出条件是什么|触发信号是/.test(s.frontText),
      '题面是开放式主动回忆，不是选择题或表征点名');

    ok(await cdp.evalExpr(click('.controls [data-action="reveal"]')), '能点「显示答案」');
    await sleep(300);
    s = await cdp.evalExpr(SNAP);
    ok(s.backHid === false, '点「显示答案」后答案区一次完整呈现');
    ok(s.ladderBoxes === 0 && s.wrongStepRows === 0,
      '答案区没有线索阶梯，也没有 .wrong-steps 分步');
    ok(s.backText.length > 40 && !/看完请先合上再独立回忆/.test(s.backText),
      '知识点本身完整');
    const body = await cdp.evalExpr(ANSWER_BODY);
    ok(body.ok && body.len > 40,
      '翻面后答案区一次完整呈现 back 正文（中文长片段 ' + body.hit + '/' + body.segs + ' 命中）');
    ok(s.moduleBlocks === 0, '答案区没有模块分块 DOM，也没有模块编辑器行');
    ok(!/适用情境：|易混 \/ 边界 \/ 反例：|结论 \/ 定义：/.test(s.backText),
      '答案不是按表征模块拼接的分块反馈');
    ok(s.cardBtns === 4, '显示答案后仍是四档评分：' + s.cardBtns);
    ok(s.ratingHid === false, '四档评分栏已出现');
    await cdp.evalExpr(click('.rating [data-action="rate"][data-arg="2"]'));
    await sleep(400);
    const sig1 = await cdp.evalExpr(SIGNALS);
    ok(sig1.length === 1 && sig1[0].r === 2 && !('hint' in sig1[0]),
      '评分写入一条独立本地信号（不含提示级数）：' + JSON.stringify(sig1));
    ok(!(await cdp.evalExpr("(localStorage.getItem('math3_formula_srs_v1')||'').includes('athena_pilot_signals_v1')")),
      '信号没有被写进 DB（不会进云同步载荷）');
    const vs = await cdp.evalExpr(VIEW_STATE);
    ok(vs && vs.cards && vs.cards.lim08, 'L2 视图状态已落本地：' + JSON.stringify(vs && vs.cards && vs.cards.lim08));
    ok(!(await cdp.evalExpr("(localStorage.getItem('math3_formula_srs_v1')||'').includes('athena_view_state_v1')")),
      'L2 状态没有写进 DB / 云同步载荷');

    // ---------------- ② 错题：两阶段 + 两次判断 + 自选关联卡 ----------------
    const toWrong = await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="wrong"]'));
    ok(toWrong, '能点「错题」一级 tab');
    await sleep(600);
    s = await cdp.evalExpr(SNAP);
    ok(s.relHid === true, '独立尝试前「关联知识点」标签隐藏（不提前告知考什么）');
    ok(s.backHid === true && s.ratingHid === true, '独立尝试前解析与评分栏都隐藏');
    ok(s.whintActions === 0 && s.wrongStepRows === 0, '错题页没有逐步揭示按钮与分步容器');
    ok(s.hintActions === 0 && s.ladderBoxes === 0, '错题页也不提供线索');

    await cdp.evalExpr(click('.controls [data-action="wreveal"]'));
    await sleep(400);
    s = await cdp.evalExpr(SNAP);
    ok(s.backHid === false && s.relHid === false, '阶段 1：完整答案与关联标签展开');
    ok(s.verdictOk && s.verdictBad, '阶段 1：只做「做对了 / 做错了」的客观二元判定');
    ok(s.ratingHid === true && s.linkChips === 0, '阶段 1：还不能评档、也不显示补卡清单');
    ok(await cdp.evalExpr("!document.body.innerText.includes('不确定')"), '不保留「不确定」中间态');

    await cdp.evalExpr(click('[data-action="wretry"]'));
    await sleep(400);
    s = await cdp.evalExpr(SNAP);
    ok(s.backHid === true && s.relHid === true, '阶段 2（判做错）：解析重新遮住，重做一遍');
    ok(s.ratingHid === true, '阶段 2：仍不能评分');
    ok(s.retry === 'wconfirm', '阶段 2：出现「核对答案」');

    await cdp.evalExpr(click('.retry-controls [data-action="wconfirm"]'));
    await sleep(400);
    s = await cdp.evalExpr(SNAP);
    ok(s.backHid === false, '阶段 3：核对后解析重新展开');
    ok(s.pickStage && s.pickSearch && s.pickNext,
      'T190 第 7 条：核对后先进入独立的「自选知识点」环节，有搜索框与确认按钮');
    ok(s.ratingHid === true && s.rateBtns === 0, '自选环节还没有评分栏（不会被底栏遮住）');
    ok(s.linkChips > 0, '自选环节一定有候选卡（' + s.linkChips + ' 张），不再因无关联卡而整块消失');
    await cdp.evalExpr(click('.wrong-link-chip'));
    await sleep(250);
    s = await cdp.evalExpr(SNAP);
    ok(s.pickedChips === 1, '用户可勾选确认要补的卡');

    await cdp.evalExpr(click('[data-action="wpicknext"]'));
    await sleep(400);
    s = await cdp.evalExpr(SNAP);
    ok(s.ratingHid === false && s.rateBtns === 3,
      'T190 第 7 条：确认后评错因只剩三档，不再有「做对了」（' + s.rateBtns + ' 档）');
    ok(/本轮要补的知识点卡（1 张）/.test(s.pickSummary), '评分前把已勾选的卡回显出来');

    // 选「思路错」：勾选的卡应进重点队列，错因应写本地，本轮该题稍后再出现一次
    await cdp.evalExpr(click('.rating [data-action="wrate"][data-arg="1"]'));
    await sleep(450);
    const sig2 = await cdp.evalExpr(SIGNALS);
    ok(sig2.length === 2 && sig2[1].id === 'pilot-w1' && sig2[1].r === 1,
      '第二次判断写入独立本地信号：' + JSON.stringify(sig2));
    const aq = await cdp.evalExpr("(function(){try{return JSON.parse(localStorage.getItem('athena_active_queue_v1')||'{}');}catch(e){return {};}})()");
    const items = (aq.bySubject && aq.bySubject.math3 && aq.bySubject.math3.items) || [];
    ok(items.some((x) => x.source === 'wrong' && String(x.from).indexOf('wrong:') === 0),
      '勾选的卡以错题来源加入重点队列且可回溯到题目');
    const cause = await cdp.evalExpr("(function(){try{return JSON.parse(localStorage.getItem('athena_wrong_cause_v1')||'{}');}catch(e){return {};}})()");
    ok(Object.values(cause.causes || {}).some((x) => x.cause === 'condition_miss'), '错因写到本地供下次提问定向');

    // 第二道题：看完答案直接判「做对了」，不应出现重做与四档评分
    s = await cdp.evalExpr(SNAP);
    ok(s.backHid === true && s.ratingHid === true, '已推进到第二道题（阶段重新开始，答案与评分都隐藏）');
    await cdp.evalExpr(click('.controls [data-action="wreveal"]'));
    await sleep(350);
    s = await cdp.evalExpr(SNAP);
    ok(s.verdictOk, '第二道题同样先做二元判定');
    await cdp.evalExpr(click('[data-action="wok"]'));
    await sleep(450);
    const sig3 = await cdp.evalExpr(SIGNALS);
    ok(sig3.length === 3 && sig3[2].r === 3, '做对直接按正确档结束，不重做：' + JSON.stringify(sig3[2]));

    // ---------------- ②b T189 第 6 条：错题自选卡入队后，切回学习页立刻可见 ----------------
    const ACTIVE = `(function(){try{return JSON.parse(localStorage.getItem('athena_active_queue_v1')||'{}');}catch(e){return {};}})()`;
    const SESSION = `(function(){try{return JSON.parse(localStorage.getItem('math3_formula_session_v2')||'{}');}catch(e){return {};}})()`;
    const active = await cdp.evalExpr(ACTIVE);
    const wrongItems = ((active.bySubject && active.bySubject.math3 && active.bySubject.math3.items) || [])
      .filter(function (x) { return x.source === 'wrong'; });
    ok(wrongItems.length > 0, '错题评分确实把勾选的卡写进重点队列');
    const pickedId = wrongItems[0].id;
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(500);
    s = await cdp.evalExpr(SNAP);
    ok(/重点队列/.test(s.activeBadge), 'T189 第 6 条：切回学习页立刻看到重点队列徽标：' + s.activeBadge);
    const sess = await cdp.evalExpr(SESSION);
    ok(Array.isArray(sess.deck) && sess.deck.indexOf(pickedId) >= 0,
      'T189 第 6 条：错题勾选的卡已补进当前待学队列：' + pickedId);
    const curFront = s.frontText;
    ok(curFront.length > 6, '同步不打断当前正在作答的卡片');
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="wrong"]'));
    await sleep(300);

    // ---------------- ③ T195：错因与历史状态都不改变提问方式，恒为 recall ----------------
    const seenOnce = { v: 1, cards: { lim08: { recall: { lastAt: 1000, lastResult: 2, streak: 1 } } }, lastView: { lim08: 'recall' } };
    const scenarios = [
      { label: '首次见面', state: { v: 1, cards: {}, lastView: {} }, cause: null },
      { label: '见过一次', state: seenOnce, cause: null },
      { label: '漏了前提', state: seenOnce, cause: 'condition_miss' },
      { label: '混淆', state: seenOnce, cause: 'confused' }
    ];
    const seenPrompts = {};
    for (const sc of scenarios) {
      const sess = { deck: ['lim08', 'lim09'], pos: 0, frontier: 0, pendingAdvance: false, seenAgain: {} };
      const causeVal = sc.cause
        ? JSON.stringify({ v: 1, causes: { lim08: { cause: sc.cause, wid: 'probe', t: Date.now() } } })
        : null;
      await cdp.evalExpr(
        "localStorage.setItem('athena_view_state_v1'," + JSON.stringify(JSON.stringify(sc.state)) + ");"
        + (causeVal
          ? "localStorage.setItem('athena_wrong_cause_v1'," + JSON.stringify(causeVal) + ");"
          : "localStorage.removeItem('athena_wrong_cause_v1');")
        + "localStorage.setItem('athena_active_queue_v1'," + JSON.stringify(JSON.stringify(emptyQueue)) + ");"
        + "localStorage.setItem('math3_formula_session_v2'," + JSON.stringify(JSON.stringify(sess)) + "); true"
      );
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
      await sleep(900);
      await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
      await sleep(400);
      s = await cdp.evalExpr(SNAP);
      ok(s.viewBadge === '', sc.label + '：不展示重复的提取任务徽标');
      ok(s.frontText.length > 6, sc.label + '：题面是正面问句');
      ok(s.frontText.replace(/\s+/g, '').indexOf(frontExpect.replace(/\s+/g, '')) >= 0,
        sc.label + '：题面仍与正面问句逐字一致');
      ok(s.hintActions === 0 && s.ladderBoxes === 0, sc.label + '：不提供线索阶梯');
      ok(s.choiceBtns === 0, sc.label + '：题面没有候选项');
      ok(s.backHid === true, sc.label + '：先独立回忆，答案仍隐藏');
      ok(!/下列哪一项|下面哪一句|说出条件是什么|触发信号是/.test(s.frontText),
        sc.label + '：题面是开放式主动回忆');
      seenPrompts[sc.label] = s.frontText;
    }
    ok(new Set(Object.values(seenPrompts)).size === 1,
      '自由回忆是唯一提取方式，四种错因下题面一致（实测 ' + new Set(Object.values(seenPrompts)).size + ' 种）');

    // ---------------- ⑤ econ 学科同样走自由回忆 ----------------
    await cdp.evalExpr(
      "localStorage.setItem('formula_app_subject','econ');"
      + "localStorage.removeItem('athena_view_state_v1'); true"
    );
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await sleep(1100);
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(500);
    s = await cdp.evalExpr(SNAP);
    ok(s.viewBadge === '', 'econ 学科同样不展示重复的提取任务徽标');
    ok(s.frontText.length > 6 && s.hintActions === 0, 'econ 卡题面是正面问句且不提供线索');

    // ---------------- ⑥ T186 / R4：双队列自选升权与来源可见 ----------------
    await cdp.evalExpr(
      "localStorage.setItem('athena_active_queue_v1'," +
      JSON.stringify(JSON.stringify({ v: 1, bySubject: { econ: { seeded: true, seededSig: REL_SIG.econ, items: [] } } })) + "); true"
    );
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await sleep(1000);
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(450);
    s = await cdp.evalExpr(SNAP);
    ok(s.queueBtn === '加入重点', '普通队列的卡可自选加入重点：' + s.queueBtn);
    ok(s.activeBadge === '', '未入队时不显示重点队列徽标');
    await cdp.evalExpr(click('.queue-toggle-btn'));
    await sleep(420);
    s = await cdp.evalExpr(SNAP);
    ok(/重点队列/.test(s.activeBadge), '加入后显示重点队列徽标：' + s.activeBadge);
    ok(s.queueBtn === '移出重点', '按钮切换为移出重点：' + s.queueBtn);
    ok(await cdp.evalExpr("!!localStorage.getItem('athena_active_queue_v1')"), '队列状态落独立本地键');
    ok(!(await cdp.evalExpr("(localStorage.getItem('econ_formula_srs_v1')||'').includes('athena_active_queue_v1')")),
      '队列状态不写进 DB / 云同步载荷');

    // ---------------- ⑦ T188 / R6：科目级初学建构路径 ----------------
    const injectConstruct = (o) => cdp.evalExpr("localStorage.setItem('athena_construct_v1'," + JSON.stringify(JSON.stringify(o)) + "); true");
    const reloadConstruct = async () => {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
      await sleep(850);
      await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
      await sleep(350);
    };
    await cdp.evalExpr(
      "localStorage.setItem('formula_app_subject','math3');"
      + "localStorage.removeItem('athena_view_state_v1');"
      + "localStorage.removeItem('athena_wrong_cause_v1');"
      + "localStorage.setItem('athena_construct_v1'," + JSON.stringify(JSON.stringify({
        v: 1, bySubject: { math3: { mode: 'construct', startedAt: Date.now(), graduatedAt: 0, seed: [], queue: [], cards: {}, turn: 0 } }
      })) + "); true"
    );
    await reloadConstruct();
    let cs = await cdp.evalExpr(CSNAP);
    ok(/建构路径/.test(cs.path), '学习页切到「建构路径」：' + cs.path);
    ok(/建构进度/.test(cs.progress), '显示建构进度与轮次：' + cs.progress);
    ok(/前置诊断/.test(cs.phase), '从阶段 0 前置诊断开始：' + cs.phase);
    ok(cs.rating === 0 && cs.rateBtns === 0, '建构页没有四档评分栏');
    ok(cs.mastery === '' && cs.stars === '', '建构页没有掌握度%与星标');
    ok(cs.switchBtn && cs.constructCard, '建构卡片可见，且可随时切回提取练习');

    // 读回真实前置集，把其余卡标记为已完成，聚焦一张卡走完整个阶梯
    let cstate = await cdp.evalExpr(READ_CONSTRUCT);
    const seedIds = (cstate && cstate.bySubject && cstate.bySubject.math3 && cstate.bySubject.math3.seed) || [];
    ok(seedIds.length > 0, '前置集取自该科起步章，共 ' + seedIds.length + ' 张');
    const focus = seedIds[0];
    const cardsDone = {};
    seedIds.forEach(function (id) {
      cardsDone[id] = (id === focus)
        ? { phase: 0, streak: 0, fails: 0, constructing: false, diagnosed: '', done: {}, lastAt: 0, constructedAt: 0 }
        : { phase: 5, streak: 2, fails: 0, constructing: false, diagnosed: 'no', done: { '1': true, '2': true, '3': true, '4': true, '5': true }, lastAt: 1, constructedAt: 0 };
    });
    cstate.bySubject.math3.cards = cardsDone;
    cstate.bySubject.math3.queue = [focus];
    await injectConstruct(cstate);
    await reloadConstruct();
    const dailyBefore = await cdp.evalExpr(DAILY);
    cs = await cdp.evalExpr(CSNAP);
    ok(/前置诊断/.test(cs.phase), '聚焦卡仍从前置诊断开始');

    ok(await cdp.evalExpr(click('[data-action="cdiag"][data-arg="no"]')), '能做前置诊断自评');
    await sleep(320); cs = await cdp.evalExpr(CSNAP);
    ok(/工作样例/.test(cs.phase), '诊断后进入工作样例（不跳过阶段）：' + cs.phase);
    ok(cs.stepRows >= 1 && cs.whyRows >= cs.stepRows,
      '工作样例每步外显理由：' + cs.stepRows + ' 步 / ' + cs.whyRows + ' 条');
    ok(await cdp.evalExpr(click('[data-action="cadvance"]')), '工作样例可读完继续');
    await sleep(320); cs = await cdp.evalExpr(CSNAP);
    ok(/自我解释/.test(cs.phase), '进入自我解释：' + cs.phase);
    ok(cs.selfInput && cs.refBtnDisabled === true, '必须先写出一句话，才给参考解释');
    await cdp.evalExpr("(function(){var t=document.querySelector('.construct-self-input');t.value='因为这个结论只在前提成立时才成立。';t.dispatchEvent(new Event('input',{bubbles:true}));return true;})()");
    await sleep(180); cs = await cdp.evalExpr(CSNAP);
    ok(cs.refBtnDisabled === false, '写出理由后「对照参考解释」可用');
    await cdp.evalExpr(click('[data-action="creveal"]'));
    await sleep(280); cs = await cdp.evalExpr(CSNAP);
    ok(/参考/.test(cs.reference) && cs.reference.length > 12, '自我解释给具体参考反馈');
    await cdp.evalExpr(click('[data-action="cjudge"][data-arg="yes"]'));
    await sleep(320); cs = await cdp.evalExpr(CSNAP);
    ok(/补全式提取/.test(cs.phase), '进入补全式提取：' + cs.phase);
    ok(cs.choices === 0 && cs.masked <= 1, '补全式提取不预先摆出候选项，遮罩不超过一步');

    // 补全 / 辨别两阶段：先点一次读到正确项，必要时重入本阶段点正确项
    const walkChoicePhase = async (label, nextRe) => {
      let snap = await cdp.evalExpr(CSNAP);
      if (snap.choices === 0) {
        // 干扰项不足时如实退化：显示参考 → 自评通过
        await cdp.evalExpr(click('[data-action="creveal"]'));
        await sleep(260);
        snap = await cdp.evalExpr(CSNAP);
        ok(/参考|自检|不硬凑/.test(snap.reference || snap.reason || '') || snap.reference.length > 0,
          label + '：缺可比对象时退化为自检，不硬凑选项');
        await cdp.evalExpr(click('[data-action="cjudge"][data-arg="yes"]'));
      } else {
        ok(snap.choicesHid === true && snap.cueBtn, label + '：T189 第 2 条候选项默认隐藏，要先独立回想');
        ok(await cdp.evalExpr(click('[data-action="ccue"]')), label + '：能点「需要候选」');
        await sleep(240);
        snap = await cdp.evalExpr(CSNAP);
        ok(snap.choicesHid === false, label + '：点过门槛后候选项才展开');
        await cdp.evalExpr(clickNth('.construct-choice', 0));
        await sleep(260);
        snap = await cdp.evalExpr(CSNAP);
        const ci = snap.correctIdx;
        ok(ci >= 0 && /补对了|再看一遍/.test(snap.feedback), label + '：选项有即时反馈：' + snap.feedback);
        if (!/补对了/.test(snap.feedback)) {
          await reloadConstruct();
          await cdp.evalExpr(click('[data-action="ccue"]'));
          await sleep(240);
          ok(await cdp.evalExpr(clickNth('.construct-choice', ci)), label + '：重入本阶段能点正确项');
          await sleep(260);
          snap = await cdp.evalExpr(CSNAP);
          ok(/补对了/.test(snap.feedback), label + '：点中正确项后反馈为补对');
        }
        ok(await cdp.evalExpr(click('[data-action="cstep"]')), label + '：反馈后能继续');
      }
      await sleep(320);
      snap = await cdp.evalExpr(CSNAP);
      ok(nextRe.test(snap.phase), label + ' 之后进入下一阶段：' + snap.phase);
      return snap;
    };
    await walkChoicePhase('补全式提取', /辨别练习/);
    await walkChoicePhase('辨别练习', /独立提取/);

    cs = await cdp.evalExpr(CSNAP);
    ok(cs.choices === 0 && /显示答案/.test(cs.refBtn), '独立提取不给选项，先自己回想');
    await cdp.evalExpr(click('[data-action="creveal"]'));
    await sleep(280); cs = await cdp.evalExpr(CSNAP);
    ok(cs.answer.length > 5, '核对时一次显示完整答案正文：' + cs.answer.length + ' 字');
    await cdp.evalExpr(click('[data-action="cjudge"][data-arg="yes"]'));
    await sleep(320); cs = await cdp.evalExpr(CSNAP);
    ok(/连续独立 1\/2/.test(cs.streak), '第一次独立成功累计连续次数：' + cs.streak);
    await cdp.evalExpr(click('[data-action="creveal"]'));
    await sleep(240);
    await cdp.evalExpr(click('[data-action="cjudge"][data-arg="yes"]'));
    await sleep(340);
    cs = await cdp.evalExpr(CSNAP);
    ok(cs.gradBtn, '前置集走完 + 连续 2 次独立成功 → 出现毕业确认按钮');
    ok(!cs.constructCard, '建构队列清空后进入毕业画面');

    const dailyAfter = await cdp.evalExpr(DAILY);
    ok(dailyAfter === dailyBefore, '整个建构过程没有计入今日复习数');
    ok(await cdp.evalExpr("!((localStorage.getItem('math3_formula_srs_v1')||'').includes('athena_construct_v1'))"),
      '建构状态没有写进学习库 / 云同步载荷');

    // 毕业：显式确认才切换；只留 constructedAt，不做掌握度换算
    await cdp.evalExpr(click('[data-action="cgraduate"]'));
    await sleep(380);
    cstate = await cdp.evalExpr(READ_CONSTRUCT);
    ok(cstate.bySubject.math3.mode === 'retrieval', '显式确认后才切到提取模式');
    ok(cstate.bySubject.math3.graduatedAt > 0, '记录毕业时间');
    ok(cstate.bySubject.math3.cards[focus].constructedAt > 0, '只留本地 constructedAt 标记用于统计');
    ok(!/stability|mastery|掌握度/i.test(JSON.stringify(cstate)), '建构状态里没有稳定性 / 掌握度换算');
    cs = await cdp.evalExpr(CSNAP);
    ok(!cs.constructCard && await cdp.evalExpr("!!document.querySelector('.card .front')"), '切回后恢复正常知识卡提取会话');

    // 可回退：设置页切回建构，进度仍在
    ok(await cdp.evalExpr(click('[data-shell="settings"]')), '能进设置页');
    await sleep(350);
    ok(await cdp.evalExpr("(function(){var b=[...document.querySelectorAll('.settings-wrap button')].find(x=>x.textContent==='数据与同步');if(!b)return false;b.click();return true})()"), '可打开数据与同步设置');
    await sleep(150);
    ok(await cdp.evalExpr("(function(){var a=document.querySelector('#content-editor-entry a');if(!a)return false;var u=new URL(a.href),t=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';return u.origin==='http://127.0.0.1:17846' && u.pathname==='/open' && u.searchParams.get('theme')===t && a.target==='_blank'})()"), '内容编辑器入口指向本机服务并传递主题');
    ok(await cdp.evalExpr("(function(){var t=document.getElementById('themeToggle'),a=document.querySelector('#content-editor-entry a');t.click();a.addEventListener('click',function(e){e.preventDefault()},{once:true});a.click();var expected=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light',ok=new URL(a.href).searchParams.get('theme')===expected;t.click();return ok})()"), '切换主题后编辑器入口使用最新主题');
    // 服务探测可能已失败：入口会正常打开帮助，而不是留在设置页。
    if (await cdp.evalExpr("!document.querySelector('.settings-wrap')")) {
      ok(await cdp.evalExpr("document.querySelector('.app-help-detail')?.textContent.includes('本机内容编辑器')"), '编辑服务未就绪时显示启动帮助');
      ok(await cdp.evalExpr(click('[data-shell="settings"]')), '从编辑器帮助返回设置');
      await sleep(350);
    }

    ok(await cdp.evalExpr("(function(){var b=[...document.querySelectorAll('.settings-wrap button')].find(x=>x.textContent==='学习偏好');if(!b)return false;b.click();return true})()"), '可返回学习设置');
    await sleep(150);
    ok(await cdp.evalExpr("!!document.querySelector('.construct-mode-seg')"), '设置页提供科目级「学习路径」开关');
    ok(await cdp.evalExpr(click('[data-action="cmode"][data-arg="construct"]')), '可切回初学建构');
    await sleep(350);
    cstate = await cdp.evalExpr(READ_CONSTRUCT);
    ok(cstate.bySubject.math3.mode === 'construct', '毕业可回退，科目开关可逆');
    ok(cstate.bySubject.math3.cards[focus].streak >= 2, '回退后建构进度没有丢');

    // ---------------- ⑧ T189 第 3 / 4 / 5 条：卡面定制、原理依据、统计分流 ----------------
    const setConstructMode = (mode) => cdp.evalExpr(
      "(function(){try{var s=JSON.parse(localStorage.getItem('athena_construct_v1')||'{}');"
      + "if(!s.bySubject)s.bySubject={};if(!s.bySubject.math3)s.bySubject.math3={};"
      + "s.v=1;s.bySubject.math3.mode=" + JSON.stringify(mode) + ";"
      + "localStorage.setItem('athena_construct_v1',JSON.stringify(s));return true;}catch(e){return false;}})()"
    );
    const reload = async () => {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
      await sleep(900);
    };

    // 8.1 学习页：数据与操作分栏，操作全部线稿图标
    await setConstructMode('retrieval');
    await reload();
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(400);
    const ui = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      split:!!q('.learn-badges')&&!!q('.learn-actions'),
      iconBtns:document.querySelectorAll('.learn-actions .icon-btn').length,
      svgs:document.querySelectorAll('.learn-actions .ui-icon').length,
      star:!!q('.queue-toggle-btn .ui-icon'),pencil:!!q('.learn-edit .ui-icon'),
      cfg:!!q('[data-action="badgecfg"]'),
      badges:document.querySelectorAll('.learn-badges .badge').length,
      cat:!!q('.cat-badge'),mastery:!!q('.mastery-badge'),stars:!!q('.star-badge'),
      queueBtn:(q('.queue-toggle-btn')||{}).textContent||''
    };})()`);
    ok(ui.split, 'T189 第 3 条：卡面上方拆成数据标签栏与操作栏');
    ok(ui.iconBtns >= 3 && ui.svgs >= 3, '加入重点 / 编辑 / 数据标签都用 SVG 图标：' + ui.iconBtns + ' 个');
    ok(ui.star && ui.pencil && ui.cfg, '星标、铅笔与滑块三个入口都可见');
    ok(ui.queueBtn === '加入重点' || ui.queueBtn === '移出重点', '图标按钮保留可访问文字：' + ui.queueBtn);
    ok(ui.cat && ui.mastery && ui.stars, '默认仍展示章节、掌握度与星级（不改变既有信息量）');

    // 8.2 数据标签真的能勾、关掉的项不再渲染
    ok(await cdp.evalExpr(click('[data-action="badgecfg"]')), '卡面滑块能直达设置里的定制区');
    await sleep(400);
    const cfg = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      box:!!q('#card-badge-config'),
      chips:document.querySelectorAll('#card-badge-config .badge-config-chips .chip').length,
      text:(q('#card-badge-config')||{}).textContent||'',
      tab:(function(){var a=document.querySelectorAll('.settings-wrap > .chips .chip'),r=[];for(var i=0;i<a.length;i++)r.push(a[i].textContent||'');return r.join('|');})(),
      statsBox:!!q('#stats-tag-config'),
      statsChips:document.querySelectorAll('#stats-tag-config .badge-config-chips .chip').length
    };})()`);
    ok(cfg.box, '设置页出现「卡面数据标签」定制区');
    ok(cfg.chips === 6, '六类卡面标签可逐项开关：' + cfg.chips);
    ok(/界面与外观/.test(cfg.tab), 'T190 第 6 条：卡面标签设置已搬进「界面与外观」栏');
    ok(cfg.statsBox && cfg.statsChips >= 14,
      'T190 第 6 条：顶部统计条标签也有定制区，且可选项更多：' + cfg.statsChips);
    ok(/精简/.test(cfg.text) && /全部显示/.test(cfg.text), '提供「精简」与「全部显示」两个预设');
    ok(await cdp.evalExpr(clickNth('#card-badge-config > .chips .chip', 0)), '可点「精简」预设');
    await sleep(420);
    const appearance = await cdp.evalExpr(
      "(function(){try{return JSON.parse(localStorage.getItem('athena_appearance_v1')||'null');}catch(e){return null;}})()"
    );
    ok(appearance && Array.isArray(appearance.cardBadges) && appearance.cardBadges.length === 1
      && appearance.cardBadges[0] === 'cat',
      'T190 第 6 条：精简预设落到单一全局外观键，不分科目：' + JSON.stringify(appearance && appearance.cardBadges));
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(420);
    const lean = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      cat:!!q('.cat-badge'),task:!!q('.question-view-badge'),
      mastery:!!q('.mastery-badge'),stars:!!q('.star-badge'),
      actions:document.querySelectorAll('.learn-actions .icon-btn').length
    };})()`);
    ok(lean.cat && !lean.task, '精简后只留章节标签');
    ok(!lean.mastery && !lean.stars, '关掉的掌握度与星级真的不再渲染');
    ok(lean.actions >= 3, '精简只动数据标签，编辑与入队入口始终保留');

    // 8.3 原理页：本版依据分类与逐条出处
    ok(await cdp.evalExpr(click('[data-shell="principle"]')), '能进原理页');
    await sleep(400);
    const kbCats = await cdp.evalExpr(
      "(function(){var a=document.querySelectorAll('.kb-cat-label'),r=[];for(var i=0;i<a.length;i++)r.push(a[i].textContent||'');return r.join('|');})()"
    );
    const kbList = await cdp.evalExpr(
      "(function(){var a=document.querySelectorAll('.kb-item'),r=[];for(var i=0;i<a.length;i++)r.push(a[i].textContent||'');return r.join('|');})()"
    );
    ok(/学习科学依据/.test(kbCats) && kbCats.indexOf('学习科学依据') === 0,
      '原理页置顶学习科学依据');
    ['主动回忆', '专业知识反转', '认知负荷', '学习判断'].forEach(function (t) {
      ok(kbList.indexOf(t) >= 0, '原理页收录相关研究：' + t);
    });
    let allKb = '';
    for (let i = 0; i < 5; i++) {
      await cdp.evalExpr(clickNth('.kb-item', i));
      await sleep(110);
      allKb += await cdp.evalExpr("(document.querySelector('.kb-card')||{}).textContent||''");
    }
    ok(/Carpenter & DeLosh 2006/.test(allKb) && /Kang, McDermott & Roediger 2007/.test(allKb),
      '低线索结论写明两条核实过的实验出处');
    ok(/Kalyuga/.test(allKb) && /Harp & Mayer 1998/.test(allKb),
      '路径分流与界面精简各有核实过的出处');
    ok(/开放式回忆/.test(allKb) && !/本版：|重点队列/.test(allKb), '原理条目聚焦认知科学，操作方法归入帮助');
    ok(!/展开一级表征线索/.test(allKb), '原理页不再描述线索阶梯');

    // 8.4 统计页：两条路径各看各的口径
    ok(await cdp.evalExpr(click('[data-shell="stats"]')), '能进统计页');
    await sleep(420);
    const ps = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      box:!!q('.path-overview'),
      kpis:document.querySelectorAll('.path-overview .stat-kpi').length,
      text:(q('.path-overview')||{}).textContent||'',
      cfg:!!q('[data-action="pathcfg"]')
    };})()`);
    ok(ps.box && ps.kpis >= 3, 'T189 第 5 条：统计页有学习路径总览与关键数字');
    ok(/提取练习/.test(ps.text) && !/共 \d+ 科/.test(ps.text) && !(await cdp.evalExpr("!!document.querySelector('.path-subject-row')")), '只展示当前学科路径');
    ok(ps.cfg, '统计页能直达学习路径设置');
    await setConstructMode('construct');
    await reload();
    await cdp.evalExpr(click('[data-shell="stats"]'));
    await sleep(420);
    const pc = await cdp.evalExpr("(function(){var e=document.querySelector('.path-overview');return e?e.textContent:'';})()");
    ok(/建构中/.test(pc), '切到建构模式后统计页随之改口径');
    ok(/起步章已走完/.test(pc) && /建构完成度/.test(pc), '建构模式改看阶段进度，而非今日复习数');
    ok(await cdp.evalExpr("!!document.querySelector('.path-overview .context-help')"), '路径口径通过就近帮助说明');

    // ---------------- ⑨ T190 七条问题的界面实测 ----------------
    // 8.2 把卡面标签改成了「精简」，这里恢复全选，才能测重点队列名次徽标。
    await cdp.evalExpr(
      "(function(){try{var a=JSON.parse(localStorage.getItem('athena_appearance_v1')||'{}');"
      + "a.cardBadges=['cat','task','queue','first','mastery','star','sched'];"
      + "localStorage.setItem('athena_appearance_v1',JSON.stringify(a));return true;}catch(e){return false;}})()"
    );
    await setConstructMode('retrieval');
    await reload();
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(420);

    // 9.1 答案区一次完整呈现 back 正文，没有模块分块 DOM
    s = await cdp.evalExpr(SNAP);
    ok(/重点队列|今日新学/.test(s.statsTags), 'T190 第 6 条：顶部统计条按勾选显示数据标签');
    ok(s.statsCfg, '卡片更多菜单提供顶部数据标签设置');
    ok(await cdp.evalExpr(click('[data-action="reveal"]')), '可点开答案');
    await sleep(420);
    const answer = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      claim:!!q('.answer-claim'),
      moduleBlocks:document.querySelectorAll('.back .struct-module, .back .struct-module-label, .back .struct-module-item, .struct-editor-row, .struct-editor-spare').length,
      rawDollar:(function(){var b=q('.back');return b?(b.textContent||'').indexOf('$')>=0:false;})(),
      katexErrors:document.querySelectorAll('.back .katex-error').length,
      katex:document.querySelectorAll('.back .katex').length,
      text:(q('.back')||{}).textContent||'',
      examType:document.body.innerText.indexOf('常考题型')
    };})()`);
    ok(!answer.claim && answer.moduleBlocks === 0,
      'T196 第 1 条：答案区一次呈现完整答案正文，没有独立结论文本层与模块分块 DOM');
    ok(answer.text.length > 40 && !/适用情境：|易混 \/ 边界 \/ 反例：|结论 \/ 定义：/.test(answer.text),
      '答案是一段完整正文，不是分块拼接的模块反馈');
    ok(!answer.rawDollar && answer.katexErrors === 0,
      'T196 第 2 条：公式被 KaTeX 正常渲染，没有裸露的 $ 或渲染错误（katex=' + answer.katex + '）');
    ok(answer.examType < 0, 'T196 第 1 条：「常考题型」字段已从界面消失');

    // 9.2 编辑器直接编辑标题 / 正面 / 答案正文，没有模块编辑器
    ok(await cdp.evalExpr(click('.learn-edit')), '可打开卡片编辑器');
    await sleep(360);
    const ed = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      rows:document.querySelectorAll('.struct-editor-row').length,
      spare:!!q('.struct-editor-spare'),
      textareas:document.querySelectorAll('.edit-card textarea').length,
      text:(q('.edit-card')||{}).textContent||'',
      answerField:(function(){var a=document.querySelectorAll('.edit-card .wrong-field');for(var i=0;i<a.length;i++){var t=(a[i].textContent||'').trim();if(t.indexOf('答案')===0)return true;}return false;})()
    };})()`);
    ok(ed.rows === 0 && !ed.spare, '编辑器不再有逐类表征模块行与折叠区');
    ok(ed.textareas >= 3, '标题 / 正面 / 答案都可直接编辑正文（' + ed.textareas + ' 个输入框）');
    ok(ed.text.indexOf('常考题型') < 0 && ed.answerField,
      '编辑器直接编辑「答案（背面）」正文，且已无常考题型字段');
    await cdp.evalExpr("(function(){var m=document.querySelector('.map-modal');if(m)m.remove();return true;})()");

    // 9.3 重点队列优先级：总数与剩余数可见，且待学区顺序真的按队列排
    const pri = await cdp.evalExpr(`(function(){try{
      var st=JSON.parse(localStorage.getItem('athena_active_queue_v1')||'{}');
      if(!st.bySubject)st.bySubject={};
      st.v=1;st.bySubject.math3={seeded:true,seededSig:${JSON.stringify(REL_SIG.math3)},items:[
        {id:'lim02',source:'user',weight:1,addedAt:1},
        {id:'lim03',source:'wrong',weight:4,addedAt:2}
      ]};
      localStorage.setItem('athena_active_queue_v1',JSON.stringify(st));
      var ss=JSON.parse(localStorage.getItem('math3_formula_session_v2')||'{}');
      ss.deck=['lim02','lim03'].concat((ss.deck||[]).filter(function(x){return x!=='lim02'&&x!=='lim03';}));
      ss.pos=0;ss.frontier=0;localStorage.setItem('math3_formula_session_v2',JSON.stringify(ss));
      return true;}catch(e){return false;}})()`);
    ok(pri, '可注入重点队列用于优先级实测');
    await reload();
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(450);
    const pq = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      badge:(q('.active-queue-badge')||{}).textContent||'',
      first:(function(){try{var d=JSON.parse(localStorage.getItem('math3_formula_session_v2')||'{}');return (d.deck||[])[d.frontier||0];}catch(e){return '';}})(),
      activeValue:(q('[data-stat-key="active"] .stat-value')||{}).textContent||'',
      activeLabel:(q('[data-stat-key="active"]')||{}).title||''
    };})()`);
    ok(/重点队列 \d+ 张 · 剩余 \d+ 张/.test(pq.badge) && !/第/.test(pq.badge), '重点队列显示总数与剩余数：' + pq.badge);
    ok(pq.first === 'lim03', 'T190 第 5 条：到期吸附后仍按权重把重点卡压在待学区最前：' + pq.first);
    ok(/重点队列/.test(pq.activeLabel) && /\d+\s*\/\s*\d+/.test(pq.activeValue), '统计条也能看到重点队列总数与剩余数');

    // 9.4 更多菜单 → 外观页，勾掉一项后真的不再显示
    ok(await cdp.evalExpr(click('.learn-more-trigger')), '卡片更多菜单可打开');
    ok(await cdp.evalExpr(click('.learn-more [data-action="statstagcfg"]')), '顶部数据标签设置入口可点');
    await sleep(400);
    const appPage = await cdp.evalExpr(`(function(){var q=function(s){return document.querySelector(s);};return {
      box:!!q('#stats-tag-config'),
      chips:document.querySelectorAll('#stats-tag-config .badge-config-chips .chip').length,
      theme:!!q('#appearance-look-config'),
      text:(q('.settings-wrap')||{}).textContent||''
    };})()`);
    ok(appPage.box && appPage.theme, 'T190 第 6 条：「界面与外观」页含统计条标签与主题设置');
    ok(appPage.chips >= 14, '数据标签可选项比旧版六项更多：' + appPage.chips);
    ok(/不分科目|全局生效/.test(appPage.text), '明确说明外观设置全局生效、不分科目');
    ok(await cdp.evalExpr(clickNth('#stats-tag-config > .chips .chip', 0)), '可点统计条「精简」预设');
    await sleep(350);
    await cdp.evalExpr(click('.nav-btn.module-tab[data-arg="cards"]'));
    await sleep(420);
    const leanStats = await cdp.evalExpr(`(function(){var a=document.querySelectorAll('.stats-bar .stat'),r=[];for(var i=0;i<a.length;i++)r.push(a[i].textContent||'');return r.join('|');})()`);
    ok(leanStats && leanStats.split('|').length === 2,
      'T190 第 6 条：精简后统计条只剩两项，写死的六项已被替换：' + leanStats);

    const errs = await cdp.evalExpr('window.__errs.slice()');
    ok(errs.length === 0, '全程无未捕获异常（window.__errs=' + errs.length + '）');
    console.log(fail === 0
      ? '结论：综合界面检查通过（自由回忆、错题两阶段、建构、重点队列、外观与统计）'
      : '结论：存在 ' + fail + ' 项失败');
    process.exitCode = fail === 0 ? 0 : 1;
  } finally {
    try { chromeProc.kill(); } catch (e) { /* ignore */ }
    srv.close();
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
