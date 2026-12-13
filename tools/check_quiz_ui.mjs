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
    seed() {
      clearQuizSession();
      DATA = DATA.slice(0, 2);
      DATA.forEach(f => { DB.cards[f.id] = defaultCard(); });
      DB.log.quiz = []; DB.log.revlogs = []; DB.log.counts = {};
      DB.settings.quizCfg = { cards: { count: 2, cats: [], diff: [1, 5], mastery: [0, 100] } };
      quizCfg = null; currentModule = 'cards'; currentView = 'quiz'; startQuiz();
    },
    go() { handleAction('nav', 'quiz'); },
    info() { return JSON.parse(JSON.stringify({ quiz, cards: DB.cards, records: DB.log.quiz, revlogs: DB.log.revlogs })); }
  };`;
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


async function main() {
  const chrome = findChrome();
  assert.ok(chrome, '找不到 Chrome/Edge；可设置 CHROME_PATH');
  const server = await startServer();
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-quiz-ui-'));
  const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-extensions',
    '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let cdp;
  let checks = 0;
  const ok = (cond, label) => { assert.ok(cond, label); console.log('PASS ' + label); checks++; };
  try {
    let debugPort;
    for (let i = 0; i < 80; i++) {
      try { debugPort = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); if (debugPort) break; } catch {}
      await sleep(100);
    }
    assert.ok(debugPort, '浏览器调试端点未就绪');
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    cdp = new CDP(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    const load = async () => {
      await cdp.send('Page.navigate', { url });
      for (let i = 0; i < 120; i++) {
        if (await cdp.evalExpr("!!(window.__quizCheck && document.querySelector('.home-wrap'))")) return;
        await sleep(100);
      }
      throw new Error('应用启动超时');
    };
    const click = async selector => {
      ok(await cdp.evalExpr(`(() => { const b=document.querySelector(${JSON.stringify(selector)}); if(!b) return false; b.click(); return true; })()`), '点击 ' + selector);
    };
    const rate = async r => { await click('[data-action="qreveal"]'); await click(`[data-action="qrate"][data-arg="${r}"]`); };
    const info = () => cdp.evalExpr('window.__quizCheck.info()');
    await load();
    await cdp.evalExpr('window.__quizCheck.seed()');
    ok(!(await cdp.evalExpr("!!document.querySelector('.quiz-wrap .back')")), '首答未翻面时答案隐藏');
    await rate(0);
    const firstId = (await info()).quiz.qs[0].id;
    await click('[data-action="qnext"]');
    await rate(2);
    await click('[data-action="qnext"]');
    await rate(2);
    let state = await info();
    ok(state.quiz.report.total === 2 && state.quiz.report.pct === 50, '首答两张，回忆率50%，回炉不增加分母');
    ok(state.quiz.report.retryCount === 1 && state.quiz.report.retryRecovered === 1, '单独显示回炉一次、恢复一张');
    ok(state.revlogs.filter(r => r.cid === firstId).length === 2, '首次遗忘与回炉结果各写一条实际评分日志');
    const due = state.cards[firstId].due;
    await load(); await cdp.evalExpr('window.__quizCheck.go()'); state = await info();
    ok(state.quiz.report.total === 2 && state.records.length === 1, '刷新恢复完成报告，不重复计数');
    ok(state.cards[firstId].due === due && due > Date.now(), '真实加载学习库保留自测延期排期');
    await cdp.evalExpr('window.__quizCheck.seed()'); await rate(0);
    await load(); await cdp.evalExpr('window.__quizCheck.go()'); state = await info();
    ok(state.quiz.qs[0].done && state.quiz.qs.length === 3, '刷新恢复未完成回炉与已评分卡');
    ok(await cdp.evalExpr("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='结束并查看报告'); b?.click(); return !!b; })()"), '可提前结束自测');
    state = await info();
    ok(state.quiz.report.total === 1 && state.quiz.report.unanswered === 1, '提前结束只统计已答卡，未答卡不评分');
    ok(state.revlogs.length === 1 && state.records.length === 1, '提前结束不虚构一次作答，不重复写报告');
    ok(await cdp.evalExpr('document.documentElement.scrollWidth <= 390'), '390像素移动视口无横向溢出');
    const screenshot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const out = path.join(ROOT, 'backup/scratch/quiz-closure-2026-12-12'); fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'quiz-report-mobile.png'), Buffer.from(screenshot.data, 'base64'));
    console.log(`自测界面检查：${checks} 项通过。`);
  } finally {
    try { cdp?.ws.close(); } catch {}
    proc.kill();
    await new Promise(resolve => server.close(resolve));
    // 仅清理由本工具在系统临时目录创建的独立浏览器目录。
    if (path.dirname(path.resolve(profile)) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('athena-quiz-ui-')) {
      try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
    }
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
