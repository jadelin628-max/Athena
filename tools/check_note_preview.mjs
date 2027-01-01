#!/usr/bin/env node
/* 笔记数学预览真实界面检查：零 npm 依赖，临时独立浏览器配置，不读写用户浏览器。
 * 仅在临时服务返回的构建中注入测试入口，项目产物不含测试钩子。
 * 使用 Node 原生 WebSocket（Node >=22）；CHROME_PATH 可指定 Chrome/Edge。
 *
 * 覆盖：知识卡、浏览页、追溯面板、手动错题、题库笔记五个入口；中文输入法；保存后重载；
 * 窄屏长公式；异常输入（XSS / 未闭合 / 无效公式 / 货币符号）；遮答；写入对象隔离；
 * 跨科追溯笔记回归；预览开关不触发保存、评分或时间戳。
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

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf'
};

const PROBE = `
window.__noteCheck = {
  info() {
    return {
      subject: currentSubjectId, view: currentView, module: currentModule,
      deck: deck.slice(), pos: pos, frontier: frontier, bankOpen: bankOpen
    };
  },
  firstCardId() { return DATA[0] && DATA[0].id; },
  cardIdAt(i) { return DATA[i] && DATA[i].id; },
  seedCardNote(id, note, upd) {
    if (!DB.cards[id]) DB.cards[id] = defaultCard();
    DB.cards[id].notes = note;
    DB.cards[id].noteUpd = upd == null ? 1000 : upd;
    return id;
  },
  enterLearn(id) {
    if (!DATA.some(function (f) { return f.id === id; })) throw Error('missing card ' + id);
    deck = [id]; pos = 0; frontier = 0; pendingAdvance = false; presentedId = id;
    currentModule = 'cards'; currentView = 'learn';
    saveSession();
    renderApp();
    return id;
  },
  enterBrowse(id) {
    currentModule = 'cards'; currentView = 'browse';
    browseExpanded = {}; if (id) browseExpanded[id] = true;
    renderApp();
  },
  enterBankList() {
    bankOpen = null; currentModule = 'cards'; currentView = 'bank';
    renderApp();
  },
  enterBank(qid) {
    bankOpen = qid; currentModule = 'cards'; currentView = 'bank';
    renderApp();
  },
  goWrong() {
    currentModule = 'wrong'; currentView = 'wrong';
    renderApp();
  },
  setWrongNote(wid, note) {
    if (DB.wrongs[wid]) DB.wrongs[wid].notes = note;
  },
  enterWrong(wid) {
    wrongDeck = [wid]; wrongFrontier = 0; wrongPos = 0; wrongPhase = 0; wrongPhaseWid = null; wrongPicked = {};
    currentModule = 'wrong'; currentView = 'wrong';
    renderApp();
    return wid;
  },
  wrongIds() { return Object.keys(DB.wrongs || {}); },
  dbCard(id) {
    var c = DB.cards[id];
    return c ? { notes: c.notes, noteUpd: c.noteUpd, state: c.state, due: c.due, reps: c.reps, lastR: c.lastR, firstLearn: c.firstLearn } : null;
  },
  dbWrong(id) {
    var w = DB.wrongs[id];
    return w ? { notes: w.notes, noteUpd: w.noteUpd, state: w.state, due: w.due, reps: w.reps, lastR: w.lastR } : null;
  },
  bankNote(id) { return bankNoteGet(id); },
  updatedAt() { return DB.updatedAt; },
  storage(key) { return localStorage.getItem(key); },
  parsed(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
  saveNow() { saveDB(); flushSave(); },
  dismissPopup() { var m = document.querySelector('.countdown-modal'); if (m) m.remove(); }
};
`;

function startServer(product) {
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
const L = (s) => JSON.stringify(s);

async function main() {
  const chrome = findChrome();
  assert.ok(chrome, '找不到 Chrome/Edge；可设置 CHROME_PATH');
  const product = buildProduct().replace(/\}\)\(\);\s*$/, PROBE + '\n})();');
  assert.ok(product.includes('window.__noteCheck'), '测试钩子必须仅注入探针服务的产物');
  const server = await startServer(product);
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'athena-note-preview-'));
  const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-extensions',
    '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
    { stdio: 'ignore', windowsHide: true });
  let cdp;
  let checks = 0;
  const check = (cond, label) => { assert.ok(cond, label); console.log('PASS ' + label); checks++; };
  try {
    let debugPort;
    for (let i = 0; i < 80; i++) {
      try { debugPort = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0].trim(); if (debugPort) break; } catch {}
      await sleep(100);
    }
    assert.ok(debugPort, '浏览器调试端点未就绪');
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    cdp = new CDP(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Network.setBypassServiceWorker', { bypass: true });
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: "window.__noteErrors=[];window.__xss=undefined;addEventListener('error',e=>window.__noteErrors.push(String(e.message)));addEventListener('unhandledrejection',e=>window.__noteErrors.push(String(e.reason)));"
    });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

    const js = async (expr) => {
      try { return await cdp.evalExpr(expr); } catch (e) { throw new Error(e.message + ' :: ' + expr.slice(0, 240)); }
    };
    const poll = async (expr, label) => {
      for (let i = 0; i < 160; i++) {
        try { if (await cdp.evalExpr(expr)) return; } catch {}
        await sleep(100);
      }
      throw new Error('等待超时：' + (label || expr));
    };
    const click = async (sel, label) => {
      const did = await js(`(() => { const e = document.querySelector(${L(sel)}); if (!e) return false; e.click(); return true; })()`);
      check(did, label || ('点击 ' + sel));
    };
    const clickButtonText = async (text, label) => {
      const did = await js(`(() => { const e = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === ${L(text)}); if (!e) return false; e.click(); return true; })()`);
      check(did, label || ('点击按钮 ' + text));
    };
    const fill = async (sel, value, label) => {
      const did = await js(`(() => {
        const e = document.querySelector(${L(sel)}); if (!e) return false;
        e.focus(); e.value = ${L(value)};
        e.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: null }));
        return true;
      })()`);
      check(did, label || ('填写 ' + sel));
    };
    const fillAt = async (sel, index, value, label) => {
      const did = await js(`(() => {
        const e = document.querySelectorAll(${L(sel)})[${index}]; if (!e) return false;
        e.focus(); e.value = ${L(value)};
        e.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: null }));
        return true;
      })()`);
      check(did, label || ('填写 ' + sel + '[' + index + ']'));
    };
    const val = async (sel) => js(`document.querySelector(${L(sel)})?.value`);
    const previewInfo = async (rootSel) => js(`(() => {
      const d = document.querySelector(${L(rootSel)} + ' .athena-note-preview');
      if (!d) return null;
      const body = d.querySelector('.athena-note-preview-body');
      const notes = d.closest('.notes-box') || d.closest('.trace-notes') || d.parentElement;
      const noteBox = d.closest('.notes-box');
      const r = d.getBoundingClientRect();
      return {
        open: d.open,
        text: body ? body.textContent : '',
        katex: d.querySelectorAll('.katex').length,
        blocks: d.querySelectorAll('.athena-note-preview-block').length,
        raws: [...d.querySelectorAll('.athena-note-preview-raw')].map((x) => x.textContent),
        editable: d.querySelectorAll('textarea,input,select,[contenteditable="true"]').length,
        rectW: r.width, rectH: r.height,
        notesHiddenClass: !!(noteBox && noteBox.classList.contains('hidden')),
        notesDisplay: noteBox ? getComputedStyle(noteBox).display : null,
        notesVisible: !!(noteBox && noteBox.getClientRects().length > 0 && getComputedStyle(noteBox).display !== 'none'),
        bodyWhiteSpace: body ? getComputedStyle(body).whiteSpace : null,
        images: d.querySelectorAll('img,script,b').length
      };
    })()`);
    const openPreview = async (rootSel, label) => {
      const info = await previewInfo(rootSel);
      check(!!info, (label || rootSel) + '：预览存在');
      if (!info.open) await click(`${rootSel} .athena-note-preview > summary`, (label || rootSel) + '：打开预览');
      await poll(`document.querySelector(${L(rootSel)} + ' .athena-note-preview')?.open === true`, '预览展开');
    };
    const closePreview = async (rootSel, label) => {
      const info = await previewInfo(rootSel);
      if (info && info.open) await click(`${rootSel} .athena-note-preview > summary`, (label || rootSel) + '：收起预览');
      await poll(`document.querySelector(${L(rootSel)} + ' .athena-note-preview')?.open === false`, '预览收起');
    };
    const storageKey = (sid) => sid + '_formula_srs_v1';
    const rawSnapshot = (sid) => js(`window.__noteCheck.storage(${L(storageKey(sid))})`);
    const enterSubject = async (sid, tag) => {
      await js(`localStorage.setItem('formula_app_subject', ${L(sid)})`);
      await cdp.send('Page.navigate', { url: url + '?' + tag });
      await poll(`location.search === '?${tag}' && !!document.querySelector('.home-wrap') && !!window.__noteCheck`, '进入 ' + sid);
      await poll("typeof katex !== 'undefined' && typeof katex.render === 'function'", 'KaTeX 本地加载');
      await js('window.__noteCheck.dismissPopup()');
    };

    // ---------------- 启动：math3 ----------------
    await cdp.send('Page.navigate', { url });
    await poll("!!document.querySelector('.home-wrap') && !!window.__noteCheck", '首屏就绪');
    await enterSubject('math3', 'm3');

    // ---------------- 1. 知识卡（学习页） ----------------
    const learnCard = await js('window.__noteCheck.firstCardId()');
    check(!!learnCard, '知识卡入口：取得卡片');
    const secret = '遮答秘密 $e^{i\\pi}+1=0$ 与金额 $5 和 $10';
    await js(`window.__noteCheck.seedCardNote(${L(learnCard)}, ${L(secret)}, 111); window.__noteCheck.saveNow();`);
    await js(`window.__noteCheck.enterLearn(${L(learnCard)});`);
    await poll("!!document.querySelector('.knowledge-card-view .front')", '知识卡渲染');
    let pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo && !pinfo.open && pinfo.notesHiddenClass && pinfo.notesDisplay === 'none', '遮答：知识卡未显示答案时笔记区隐藏');
    check(pinfo && pinfo.rectW === 0 && pinfo.rectH === 0 && pinfo.text === '', '遮答：知识卡未显示答案时预览不可见且未提前绘制内容');
    check(await js("!document.body.innerText.includes('遮答秘密')"), '遮答：知识卡页面正文不含隐藏笔记');

    // 保留原 textarea 节点引用
    await js("window.__ta = document.querySelector('.knowledge-card-view .card-notes');");
    await click('[data-action="reveal"]', '知识卡：显示答案（不评分）');
    await poll("!!document.querySelector('.knowledge-card-view .back:not(.hidden)') && !document.querySelector('.knowledge-card-view .notes-box.hidden')", '知识卡翻面展开笔记区');
    await click('.learn-support > summary', '知识卡：展开笔记与记忆区');
    await poll("document.querySelector('.learn-support')?.open === true", '笔记区可见');
    check(await js("window.__ta === document.querySelector('.knowledge-card-view .card-notes')"), '知识卡：保留原 textarea 节点');
    check((await val('.knowledge-card-view .card-notes')) === secret, '知识卡：保留原笔记原文');

    const beforeToggle = await rawSnapshot('math3');
    const beforeCard = await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)}))`);
    await js("window.__inputCount=0;document.querySelector('.knowledge-card-view .card-notes').addEventListener('input',()=>window.__inputCount++);");
    await openPreview('.knowledge-card-view', '知识卡');
    pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo.katex >= 1 && pinfo.text.includes('$5 和 $10'), '知识卡：预览渲染行内公式且货币符号按文字显示');
    check(pinfo.editable === 0, '知识卡：预览只读（无输入控件）');
    await sleep(250);
    check((await rawSnapshot('math3')) === beforeToggle && (await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)}))`)) === beforeCard, '知识卡：打开预览不触发保存/更新时间戳/评分');
    check((await js('window.__inputCount')) === 0, '知识卡：打开预览不派发输入事件');
    await closePreview('.knowledge-card-view', '知识卡');
    await sleep(200);
    check((await rawSnapshot('math3')) === beforeToggle && (await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)}))`)) === beforeCard, '知识卡：收起预览不触发保存/更新时间戳/评分');
    await openPreview('.knowledge-card-view', '知识卡');
    await sleep(200);
    check((await rawSnapshot('math3')) === beforeToggle && (await js('window.__inputCount')) === 0, '知识卡：再次刷新预览不改存储与输入计数');

    // 纯文字与换行
    await fill('.knowledge-card-view .card-notes', '纯文字第一行\n第二行', '知识卡：填写纯文字多行笔记');
    pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo.bodyWhiteSpace === 'pre-wrap' && pinfo.text === '纯文字第一行\n第二行' && pinfo.katex === 0, '知识卡：纯文字与换行原样可读，不要求写公式');

    // 中文输入法（CDP 组合输入）
    await js(`(() => {
      const ta = document.querySelector('.knowledge-card-view .card-notes');
      window.__imeTa = ta; window.__imeEvents = [];
      ['compositionstart','compositionupdate','compositionend','input'].forEach((t) =>
        ta.addEventListener(t, (e) => window.__imeEvents.push(t + ':' + (e.isComposing ? '1' : '0'))));
      ta.value = ''; ta.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
      ta.focus();
    })()`);
    await cdp.send('Input.imeSetComposition', { text: 'shuxue', selectionStart: 6, selectionEnd: 6 });
    await sleep(80);
    await cdp.send('Input.imeSetComposition', { text: '数学', selectionStart: 2, selectionEnd: 2 });
    await sleep(80);
    await cdp.send('Input.insertText', { text: '数学' });
    await sleep(120);
    const imeVal = await val('.knowledge-card-view .card-notes');
    check(imeVal === '数学', '中文输入法：组合输入上屏文本正确（实际值=' + JSON.stringify(imeVal) + '）');
    check(await js("window.__imeTa === document.querySelector('.knowledge-card-view .card-notes') && document.activeElement === window.__imeTa"), '中文输入法：原 textarea 与焦点保持');
    pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo.text.includes('数学'), '中文输入法：预览实时显示中文笔记');
    await js(`(() => { const ta = window.__imeTa; ta.setSelectionRange(ta.value.length, ta.value.length); })()`);
    await cdp.send('Input.insertText', { text: '尾' });
    await sleep(100);
    const imeAppend = await val('.knowledge-card-view .card-notes');
    const caret = await js("(() => { const ta = window.__imeTa; return { active: document.activeElement === ta, start: ta.selectionStart, end: ta.selectionEnd, len: ta.value.length }; })()");
    check(imeAppend === '数学尾' && caret.active && caret.start === caret.len && caret.end === caret.len, '中文输入法：追加输入保留光标在末尾');
    pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo.text.includes('数学尾'), '中文输入法：追加后预览同步');

    // 异常输入 + 公式 + 原文往返
    const rawNote = [
      '第一行：中文与 English',
      '行内公式 $x^2 + y^2 = r^2$ 和金额 $5 与 $10。',
      '$$\\int_0^1 x^2 \\,dx = \\frac{1}{3}$$',
      '未闭合 $y+1 与无效 $\\frac{1}{$',
      '注入测试 <img src=x onerror="window.__xss=1"> <script>window.__xss=2</script>',
      '公式内注入 $\\text{<b>x</b>}$ 结束'
    ].join('\n');
    await fill('.knowledge-card-view .card-notes', rawNote, '知识卡：填写含公式、异常与注入文本的笔记');
    pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo.katex >= 2 && pinfo.blocks === 1, '知识卡：$...$ 与 $$...$$ 经本地 KaTeX 渲染');
    check(pinfo.text.includes('行内公式') && pinfo.text.includes('第一行：中文与 English'), '知识卡：预览保留文字说明');
    check(pinfo.text.includes('$5 与 $10') && pinfo.text.includes('未闭合 $y+1'), '知识卡：货币符号与未闭合公式可读');
    check(pinfo.raws.some((t) => t.includes('$\\frac{1}{$')), '知识卡：无效公式回退原文可读');
    check(pinfo.text.includes('<img src=x onerror="window.__xss=1">') && pinfo.images === 0 && (await js('window.__xss === undefined')), '知识卡：笔记 HTML 不被执行（安全文本节点）');
    check(await js("document.querySelector('.knowledge-card-view .athena-note-preview .katex-error') === null && window.__noteErrors.length === 0"), '知识卡：无 KaTeX 错误节点与运行时报错');
    check((await val('.knowledge-card-view .card-notes')) === rawNote, '知识卡：预览不改写原 textarea 原文');
    await poll(`JSON.parse(localStorage[${L(storageKey('math3'))}]).cards[${L(learnCard)}].notes === ${L(rawNote)}`, '知识卡：自动保存落盘');
    check(await js(`window.__noteCheck.dbCard(${L(learnCard)}).state === 'new' && !window.__noteCheck.dbCard(${L(learnCard)}).lastR`), '知识卡：打开预览与输入不改评分/状态');
    // 预览开关不改变原文与光标
    await js("window.__ta = document.querySelector('.knowledge-card-view .card-notes'); window.__ta.focus(); window.__ta.setSelectionRange(5,5);");
    await closePreview('.knowledge-card-view', '知识卡');
    await openPreview('.knowledge-card-view', '知识卡');
    check(await js("document.querySelector('.knowledge-card-view .card-notes') === window.__ta && window.__ta.value === " + L(rawNote) + " && window.__ta.selectionStart === 5 && window.__ta.selectionEnd === 5"), '知识卡：预览开关保留原 textarea、原文与输入光标');

    // ---------------- 1b. 窄屏长公式 + 切题隔离 ----------------
    const card2 = await js('window.__noteCheck.cardIdAt(1)');
    check(card2 && card2 !== learnCard, '取得第二张知识卡用于切题隔离');
    const longFormula = '$$' + Array.from({ length: 8 }, (_, i) => `\\frac{x^{${i + 1}}+y^{${i + 1}}}{${i + 1}}`).join(' + ') + '$$';
    const longNote = '长公式笔记：\n' + longFormula + '\n尾部文字 ' + 'A'.repeat(60);
    await js(`window.__noteCheck.enterLearn(${L(card2)});`);
    await poll("!!document.querySelector('.knowledge-card-view .front')", '第二张知识卡渲染');
    await click('[data-action="reveal"]', '第二张知识卡：显示答案');
    await poll("!document.querySelector('.knowledge-card-view .notes-box.hidden')", '第二张知识卡笔记区展开');
    await click('.learn-support > summary', '第二张知识卡：展开笔记区');
    await poll("document.querySelector('.learn-support')?.open === true", '第二张知识卡笔记区可见');
    await fill('.knowledge-card-view .card-notes', longNote, '知识卡：填写窄屏长公式笔记');
    await openPreview('.knowledge-card-view', '第二张知识卡');
    await poll("document.querySelector('.knowledge-card-view .athena-note-preview .katex') !== null", '长公式 KaTeX 渲染');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 500, deviceScaleFactor: 1, mobile: true });
    await sleep(250);
    const layout = await js(`(() => {
      const block = document.querySelector('.knowledge-card-view .athena-note-preview-block');
      const kd = block && block.querySelector('.katex-display');
      const body = document.querySelector('.knowledge-card-view .athena-note-preview-body');
      return {
        docW: document.documentElement.scrollWidth, winW: window.innerWidth,
        blockW: block ? block.clientWidth : 0, blockSW: block ? block.scrollWidth : 0,
        kdW: kd ? kd.clientWidth : 0, kdSW: kd ? kd.scrollWidth : 0,
        bodyW: body ? body.clientWidth : 0, bodySW: body ? body.scrollWidth : 0,
        hasKatex: !!document.querySelector('.knowledge-card-view .athena-note-preview .katex'),
        rawOk: document.querySelector('.knowledge-card-view .card-notes').value === ${L(longNote)}
      };
    })()`);
    check(layout.docW <= layout.winW + 1, '窄屏：长公式不撑破页面（页面 scrollWidth=' + layout.docW + '，视口=' + layout.winW + '）');
    check(layout.hasKatex && layout.rawOk, '窄屏：长公式渲染且原文不变');
    check(layout.kdSW > layout.kdW || layout.blockSW > layout.blockW || layout.bodySW > layout.bodyW, '窄屏：长公式在预览内部横向滚动（不裁切到页面）');
    await poll(`JSON.parse(localStorage[${L(storageKey('math3'))}]).cards[${L(card2)}].notes === ${L(longNote)}`, '长公式笔记保存');
    // 视口还原后，切回第一张卡：原文与预览不串卡
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await js(`window.__noteCheck.enterLearn(${L(learnCard)});`);
    await poll("!!document.querySelector('.knowledge-card-view .front')", '切回第一张知识卡');
    await click('[data-action="reveal"]', '切回第一张卡：显示答案');
    await click('.learn-support > summary', '切回第一张卡：展开笔记区');
    await poll("document.querySelector('.learn-support')?.open === true", '第一张卡笔记区可见');
    await openPreview('.knowledge-card-view', '第一张卡');
    pinfo = await previewInfo('.knowledge-card-view');
    check((await val('.knowledge-card-view .card-notes')) === rawNote && pinfo.text.includes('行内公式') && !pinfo.text.includes('长公式笔记'), '切题隔离：第一张卡显示自己的笔记与预览');
    await js(`window.__noteCheck.enterLearn(${L(card2)});`);
    await poll("!!document.querySelector('.knowledge-card-view .front')", '再切回第二张知识卡');
    await click('[data-action="reveal"]', '第二张卡：显示答案');
    await click('.learn-support > summary', '第二张卡：展开笔记区');
    await poll("document.querySelector('.learn-support')?.open === true", '第二张卡笔记区再次可见');
    await openPreview('.knowledge-card-view', '第二张卡');
    pinfo = await previewInfo('.knowledge-card-view');
    check((await val('.knowledge-card-view .card-notes')) === longNote && pinfo.text.includes('长公式笔记') && !pinfo.text.includes('行内公式'), '切题隔离：第二张卡只显示自己的笔记与预览');

    // 浏览页与学习页共享同一份卡片笔记。预览展开不写库，编辑沿用原保存路径。
    const browseRoot = '.browse-item[data-card="' + learnCard + '"]';
    const browseText = browseRoot + ' .card-notes';
    await js(`window.__noteCheck.enterBrowse(${L(learnCard)});`);
    await poll(`!!document.querySelector(${L(browseText)})`, '浏览页展开知识卡');
    const browseBefore = await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)}))`);
    check((await val(browseText)) === rawNote && !(await previewInfo(browseRoot)).open, '浏览页读取学习页原文，预览默认收起');
    await openPreview(browseRoot, '浏览页');
    await poll(`!!document.querySelector(${L(browseRoot + ' .athena-note-preview .katex')})`, '浏览页公式已渲染');
    check((await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)}))`)) === browseBefore, '浏览页打开预览不改笔记时间戳或记忆');
    const mixed = '费用 $5 + $x$' + '\n' + '未闭合 $x+1 ... $y^2$' + '\n' + '价格 $5 + $$x=1$$' + '\n' + '$x y$';
    await fill(browseText, mixed, '浏览页输入金额、未闭合表达式和后续公式');
    pinfo = await previewInfo(browseRoot);
    check(pinfo.katex === 4 && pinfo.blocks === 1 && pinfo.text.includes('费用 $5 + ') &&
      pinfo.text.includes('未闭合 $x+1 ... ') && pinfo.text.includes('价格 $5 + '), '浏览页保留原文前缀，正确渲染变量乘积和块公式');
    await poll(`JSON.parse(localStorage[${L(storageKey('math3'))}]).cards[${L(learnCard)}].notes === ${L(mixed)}`, '浏览页编辑自动保存');
    await click(browseRoot + ' .browse-item-head', '浏览页收起卡片');
    await poll(`!document.querySelector(${L(browseText)})`, '收起后移除笔记区');
    await click(browseRoot + ' .browse-item-head', '浏览页重新展开卡片');
    check(await val(browseText) === mixed && !(await previewInfo(browseRoot)).open, '浏览页重开原文不变，预览重新折叠');
    await fill(browseText, rawNote, '浏览页恢复原测试笔记');
    await poll(`JSON.parse(localStorage[${L(storageKey('math3'))}]).cards[${L(learnCard)}].notes === ${L(rawNote)}`, '原文恢复落盘');
    check(await js(`window.__noteCheck.dbCard(${L(learnCard)}).state==='new' && !window.__noteCheck.dbCard(${L(learnCard)}).lastR`), '浏览页编辑不产生评分');

    // ---------------- 2. 题库笔记（math3） ----------------
    await js('window.__noteCheck.enterBankList();');
    await poll("!!document.querySelector('.bank-item [data-action=\"bankOpen\"]')", '题库列表加载');
    await click('.bank-item [data-action="bankOpen"]', '题库：打开第一题详情');
    await poll("!!document.querySelector('.bank-detail-body .card-notes')", '题库详情渲染');
    const bankQ1 = await js('window.__noteCheck.info().bankOpen');
    check(!!bankQ1, '题库：取得当前题目编号');
    pinfo = await previewInfo('.bank-detail-body');
    check(!!pinfo && !pinfo.open, '题库笔记：详情页有预览入口');
    const bankBefore = await rawSnapshot('math3');
    await js("window.__inputCount=0;document.querySelector('.bank-detail-body .card-notes').addEventListener('input',()=>window.__inputCount++);");
    await openPreview('.bank-detail-body', '题库');
    pinfo = await previewInfo('.bank-detail-body');
    check(pinfo.text === '' && pinfo.katex === 0 && pinfo.editable === 0, '题库笔记：空笔记预览只读且不伪造内容');
    await closePreview('.bank-detail-body', '题库');
    await sleep(200);
    check((await rawSnapshot('math3')) === bankBefore && (await js('window.__inputCount')) === 0, '题库笔记：预览开关不触发保存/输入');
    await openPreview('.bank-detail-body', '题库');
    const bankNote1 = '题库笔记 $a^2+b^2$ 与 $5 和 $10\n第二行 $$\\frac{a}{b}$$';
    await fill('.bank-detail-body .card-notes', bankNote1, '题库笔记：填写公式与货币混合笔记');
    pinfo = await previewInfo('.bank-detail-body');
    check(pinfo.katex >= 2 && pinfo.blocks === 1 && pinfo.text.includes('$5 和 $10'), '题库笔记：行内与块公式渲染且货币符号可读');
    check((await val('.bank-detail-body .card-notes')) === bankNote1 && pinfo.editable === 0, '题库笔记：原文不变且预览只读');
    await poll(`(JSON.parse(localStorage[${L(storageKey('math3'))}]).bankNotes || {})[${L(bankQ1)}] === ${L(bankNote1)}`, '题库笔记保存');
    await sleep(150);
    const bankSaved = await rawSnapshot('math3');
    await js("window.__inputCount=0;document.querySelector('.bank-detail-body .card-notes').addEventListener('input',()=>window.__inputCount++);");
    await closePreview('.bank-detail-body', '题库');
    await openPreview('.bank-detail-body', '题库');
    await sleep(200);
    check((await rawSnapshot('math3')) === bankSaved && (await js('window.__inputCount')) === 0, '题库笔记：保存后开关预览不改时间戳/不保存');
    await click('[data-action="bankStep"][data-arg="1"]', '题库：切换到下一题');
    await poll(`window.__noteCheck.info().bankOpen !== ${L(bankQ1)} && !!document.querySelector('.bank-detail-body .card-notes')`, '下一题详情渲染');
    const bankQ2 = await js('window.__noteCheck.info().bankOpen');
    check((await val('.bank-detail-body .card-notes')) === '', '题库切题隔离：下一题不继承上一题笔记');
    await openPreview('.bank-detail-body', '题库下一题');
    pinfo = await previewInfo('.bank-detail-body');
    check(pinfo.text === '' && pinfo.katex === 0, '题库切题隔离：下一题预览不残留上一题内容');
    const bankNote2 = '第二题笔记 $c^2$';
    await fill('.bank-detail-body .card-notes', bankNote2, '题库笔记：填写第二题笔记');
    await poll(`(JSON.parse(localStorage[${L(storageKey('math3'))}]).bankNotes || {})[${L(bankQ2)}] === ${L(bankNote2)}`, '第二题笔记保存');
    await click('[data-action="bankStep"][data-arg="-1"]', '题库：切回上一题');
    await poll(`window.__noteCheck.info().bankOpen === ${L(bankQ1)} && document.querySelector('.bank-detail-body .card-notes')?.value === ${L(bankNote1)}`, '题库切回上一题保留原笔记');
    await openPreview('.bank-detail-body', '题库回到第一题');
    pinfo = await previewInfo('.bank-detail-body');
    check(pinfo.text.includes('题库笔记') && !pinfo.text.includes('第二题笔记') && pinfo.katex >= 2, '题库切题隔离：切回后预览仍是自己的笔记');

    // ---------------- 3. 手动错题（math3） ----------------
    await js('window.__noteCheck.goWrong();');
    await poll("!!document.querySelector('.wrong-toolbar') || !!document.querySelector('.center-card')", '错题页渲染');
    await clickButtonText('手动录入', '错题：打开手动录入');
    await poll("!!document.querySelector('.wrong-input-card')", '手动录入弹窗可见');
    await fillAt('.wrong-input-card textarea.wrong-input', 0, '手动错题题干：求 $x^2$', '手动错题：填写题目');
    await fillAt('.wrong-input-card textarea.wrong-input', 1, '手动错题解析：$2x$', '手动错题：填写解析');
    await clickButtonText('保存到错题本', '手动错题：保存');
    await poll("window.__noteCheck.wrongIds().length === 1", '手动错题写入本地记录');
    const wrongId = (await js('window.__noteCheck.wrongIds()'))[0];
    const secretWrong = '遮答错题笔记 $q^2$ 与 $5';
    await js(`window.__noteCheck.setWrongNote(${L(wrongId)}, ${L(secretWrong)}); window.__noteCheck.saveNow(); window.__noteCheck.enterWrong(${L(wrongId)});`);
    await poll("!!document.querySelector('.wrong-learn .front')", '错题重做卡渲染');
    pinfo = await previewInfo('.wrong-learn');
    check(pinfo && pinfo.notesHiddenClass && pinfo.notesDisplay === 'none' && pinfo.rectW === 0 && pinfo.text === '', '遮答：手动错题未显示答案时笔记与预览隐藏');
    check(await js("!document.body.innerText.includes('遮答错题笔记')"), '遮答：手动错题页面不提前泄露笔记');
    await click('[data-action="wreveal"]', '手动错题：显示完整答案');
    await poll("!!document.querySelector('.wrong-learn .notes-box:not(.hidden) .card-notes')", '手动错题：显示答案后笔记区可见');
    check((await val('.wrong-learn .card-notes')) === secretWrong, '手动错题：保留已存笔记原文');
    const wrongBefore = await rawSnapshot('math3');
    const wrongCardBefore = await js(`JSON.stringify(window.__noteCheck.dbWrong(${L(wrongId)}))`);
    await js("window.__inputCount=0;document.querySelector('.wrong-learn .card-notes').addEventListener('input',()=>window.__inputCount++);");
    await openPreview('.wrong-learn', '手动错题');
    pinfo = await previewInfo('.wrong-learn');
    check(pinfo.katex >= 1 && pinfo.text.includes('$5') && pinfo.editable === 0, '手动错题：预览渲染公式、货币可读且只读');
    await closePreview('.wrong-learn', '手动错题');
    await sleep(200);
    check((await rawSnapshot('math3')) === wrongBefore && (await js(`JSON.stringify(window.__noteCheck.dbWrong(${L(wrongId)}))`)) === wrongCardBefore && (await js('window.__inputCount')) === 0, '手动错题：预览开关不触发保存/时间戳/评分');
    await openPreview('.wrong-learn', '手动错题');
    const rawWrong = '错题笔记 $a^2+b^2$ 与 $5 和 $10\n$$\\frac{x}{y}$$';
    await fill('.wrong-learn .card-notes', rawWrong, '手动错题：填写公式笔记');
    pinfo = await previewInfo('.wrong-learn');
    check(pinfo.katex >= 2 && pinfo.blocks === 1 && pinfo.text.includes('$5 和 $10') && (await val('.wrong-learn .card-notes')) === rawWrong, '手动错题：公式渲染且原文不变');
    await poll(`JSON.parse(localStorage[${L(storageKey('math3'))}]).wrongs[${L(wrongId)}].notes === ${L(rawWrong)}`, '手动错题：笔记保存');
    check(await js(`window.__noteCheck.dbWrong(${L(wrongId)}).noteUpd > ${JSON.parse(wrongCardBefore).noteUpd || 0}`), '手动错题：输入后更新时间戳前进');
    const wrongAfterSave = await js(`JSON.stringify(window.__noteCheck.dbWrong(${L(wrongId)}))`);
    await click('[data-action="wretry"]', '手动错题：进入遮答重做阶段');
    await poll("!!document.querySelector('.wrong-learn [data-action=\"wconfirm\"]')", '错题进入遮答重做');
    pinfo = await previewInfo('.wrong-learn');
    check(pinfo && pinfo.notesHiddenClass && pinfo.notesDisplay === 'none' && pinfo.rectW === 0 && pinfo.text === '', '遮答再做：手动错题隐藏笔记与预览');
    check(await js(`JSON.stringify(window.__noteCheck.dbWrong(${L(wrongId)})) === ${L(wrongAfterSave)}`), '遮答再做：仅切阶段不改笔记记录');
    check(await js("!document.body.innerText.includes('错题笔记')"), '遮答再做：页面正文不泄露笔记');

    // ---------------- 4. 重载：保存后原文与预览回归 ----------------
    const persistBefore = {
      card: await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)}))`),
      wrong: await js(`JSON.stringify(window.__noteCheck.dbWrong(${L(wrongId)}))`)
    };
    await enterSubject('math3', 'm3reload');
    await js(`window.__noteCheck.enterLearn(${L(learnCard)});`);
    await poll("!!document.querySelector('.knowledge-card-view .front')", '重载后进入知识卡');
    await click('[data-action="reveal"]', '重载后知识卡：显示答案');
    await click('.learn-support > summary', '重载后知识卡：展开笔记区');
    await poll("document.querySelector('.learn-support')?.open === true", '重载后知识卡笔记区可见');
    check((await val('.knowledge-card-view .card-notes')) === rawNote, '保存后重载：知识卡笔记原文逐字往返');
    await openPreview('.knowledge-card-view', '重载后知识卡');
    pinfo = await previewInfo('.knowledge-card-view');
    check(pinfo.katex >= 2 && pinfo.blocks === 1 && pinfo.raws.some((t) => t.includes('$\\frac{1}{$')) && pinfo.text.includes('$5 与 $10'), '保存后重载：知识卡预览恢复公式、回退与文字');
    check(await js(`JSON.stringify(window.__noteCheck.dbCard(${L(learnCard)})) === ${L(persistBefore.card)}`), '保存后重载：知识卡笔记时间戳与评分状态不被改写');
    await js(`window.__noteCheck.enterBank(${L(bankQ1)});`);
    await poll("!!document.querySelector('.bank-detail-body .card-notes')", '重载后进入题库详情');
    check((await val('.bank-detail-body .card-notes')) === bankNote1, '保存后重载：题库笔记原文逐字往返');
    await openPreview('.bank-detail-body', '重载后题库');
    pinfo = await previewInfo('.bank-detail-body');
    check(pinfo.katex >= 2 && pinfo.text.includes('$5 和 $10'), '保存后重载：题库预览恢复');
    await js(`window.__noteCheck.enterWrong(${L(wrongId)});`);
    await poll("!!document.querySelector('.wrong-learn .front')", '重载后进入错题');
    await click('[data-action="wreveal"]', '重载后错题：显示答案');
    await poll("!!document.querySelector('.wrong-learn .notes-box:not(.hidden) .card-notes')", '重载后错题笔记区可见');
    check((await val('.wrong-learn .card-notes')) === rawWrong, '保存后重载：手动错题笔记原文逐字往返');
    await openPreview('.wrong-learn', '重载后错题');
    pinfo = await previewInfo('.wrong-learn');
    check(pinfo.katex >= 2 && pinfo.text.includes('$5 和 $10'), '保存后重载：错题预览恢复');
    check(await js(`JSON.stringify(window.__noteCheck.dbWrong(${L(wrongId)})) === ${L(persistBefore.wrong)}`), '保存后重载：错题笔记时间戳与评分状态不被改写');

    // ---------------- 5. 追溯面板（stats）：遮答/写入对象/原路返回 ----------------
    await enterSubject('stats', 'stats');
    await js("window.__noteCheck.enterLearn('pb07');");
    await poll("!!document.querySelector('.knowledge-card-view .front')", '追溯回归：进入统计科知识卡');
    await click('[data-action="reveal"]', '追溯回归：显示答案');
    await click('.learn-support > summary', '追溯回归：展开原卡笔记区');
    await poll("document.querySelector('.learn-support')?.open === true", '追溯回归：原卡笔记区可见');
    const originNote = '原卡笔记 $5 和 $10';
    await fill('.learn-wrap .card-notes', originNote, '追溯回归：填写原卡笔记');
    await poll(`JSON.parse(localStorage[${L(storageKey('stats'))}]).cards.pb07.notes === ${L(originNote)}`, '原卡笔记保存');
    await click('.learn-wrap .trace-tab[data-group="前置"]', '原卡展开前置关系');
    await poll("!!document.querySelector('.learn-wrap [data-trace-id=\"pb06\"]')", '原卡出现追溯链接');
    await click('.learn-wrap [data-trace-id="pb06"]', '追溯：打开前置卡 pb06');
    await poll("!!document.querySelector('.trace-panel') && document.querySelector('.trace-page')?.dataset.cardId === 'pb06'", '追溯面板进入 pb06');
    await click('.trace-notes > summary', '追溯：展开我的笔记');
    await poll("document.querySelector('.trace-notes')?.open === true && !!document.querySelector('.trace-notes textarea')", '追溯笔记区可见');
    const traceBefore = await rawSnapshot('stats');
    const traceCardsBefore = await js("JSON.stringify({ a: window.__noteCheck.dbCard('pb06'), b: window.__noteCheck.dbCard('pb07') })");
    await js("window.__inputCount=0;document.querySelector('.trace-notes textarea').addEventListener('input',()=>window.__inputCount++);");
    await openPreview('.trace-notes', '追溯面板');
    check((await previewInfo('.trace-notes')).editable === 0, '追溯面板：预览只读');
    await closePreview('.trace-notes', '追溯面板');
    await sleep(200);
    check((await rawSnapshot('stats')) === traceBefore && (await js("JSON.stringify({ a: window.__noteCheck.dbCard('pb06'), b: window.__noteCheck.dbCard('pb07') })")) === traceCardsBefore && (await js('window.__inputCount')) === 0, '追溯面板：预览开关不触发保存/写目标/时间戳');
    await openPreview('.trace-notes', '追溯面板');
    const currentNote = '追溯当前 $a^2$ 金额 $5 和 $10';
    await fill('.trace-notes textarea', currentNote, '追溯面板：写入当前卡笔记');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.katex >= 1 && pinfo.text.includes('$5 和 $10') && pinfo.text.includes('追溯当前'), '追溯面板：当前卡预览渲染公式');
    await poll(`JSON.parse(localStorage[${L(storageKey('stats'))}]).cards.pb06.notes === ${L(currentNote)}`, '追溯面板：当前卡笔记保存');
    check((await val('.learn-wrap .card-notes')) === originNote, '追溯写入隔离：写当前卡不改原任务输入框');
    await sleep(150);
    const afterCurrentSave = await rawSnapshot('stats');
    const afterCurrentCards = await js("JSON.stringify({ a: window.__noteCheck.dbCard('pb06'), b: window.__noteCheck.dbCard('pb07') })");
    await js("(() => { const s = document.querySelector('.trace-target'); s.value = 'origin'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await sleep(120);
    check((await val('.trace-notes textarea')) === originNote, '追溯切换写入对象：切到原任务显示原卡笔记');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.open && pinfo.text.includes('$5 和 $10') && !pinfo.text.includes('追溯当前') && pinfo.katex === 0, '追溯切换写入对象：预览同步切为原任务内容');
    check((await rawSnapshot('stats')) === afterCurrentSave && (await js("JSON.stringify({ a: window.__noteCheck.dbCard('pb06'), b: window.__noteCheck.dbCard('pb07') })")) === afterCurrentCards, '追溯切换写入对象：不触发保存或时间戳变化');
    const updatedOrigin = '原卡更新 $b^2$';
    await fill('.trace-notes textarea', updatedOrigin, '追溯面板：在 origin 写入原卡笔记');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.katex >= 1 && pinfo.text.includes('原卡更新') && !pinfo.text.includes('追溯当前'), '追溯 origin 写入：预览只反映原卡内容');
    await poll(`JSON.parse(localStorage[${L(storageKey('stats'))}]).cards.pb07.notes === ${L(updatedOrigin)} && JSON.parse(localStorage[${L(storageKey('stats'))}]).cards.pb06.notes === ${L(currentNote)}`, '追溯写入隔离：origin 写 pb07 不影响 pb06');
    check((await val('.learn-wrap .card-notes')) === updatedOrigin, '追溯 origin 写入：同步原卡 textarea');
    await sleep(150);
    const afterOriginSave = await rawSnapshot('stats');
    await js("(() => { const s = document.querySelector('.trace-target'); s.value = 'current'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await sleep(120);
    check((await val('.trace-notes textarea')) === currentNote, '追溯切换写回当前卡：原文不串');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.text.includes('追溯当前') && !pinfo.text.includes('原卡更新') && pinfo.katex >= 1, '追溯切换写回当前卡：预览不串');
    check((await rawSnapshot('stats')) === afterOriginSave, '追溯切换写回当前卡：不触发保存');
    // 逐层进入再返回：返回后保留各自笔记与预览
    await poll("!!document.querySelector('.trace-panel [data-trace-id=\"pb05\"]')", '追溯 pb06 出现前置 pb05');
    await click('.trace-panel [data-trace-id="pb05"]', '追溯：进入 pb05');
    await poll("document.querySelector('.trace-page')?.dataset.cardId === 'pb05'", '追溯面板进入 pb05');
    await click('.trace-notes > summary', 'pb05：展开笔记');
    await poll("document.querySelector('.trace-notes')?.open === true", 'pb05 笔记区展开');
    const midNote = '中间层 $m^2$';
    await openPreview('.trace-notes', 'pb05');
    await fill('.trace-notes textarea', midNote, 'pb05：写入独立笔记');
    await poll(`JSON.parse(localStorage[${L(storageKey('stats'))}]).cards.pb05.notes === ${L(midNote)} && JSON.parse(localStorage[${L(storageKey('stats'))}]).cards.pb06.notes === ${L(currentNote)}`, '逐层笔记隔离：pb05 与 pb06 各自保存');
    await click('.trace-return', '追溯：返回上一层 pb06');
    await poll("document.querySelector('.trace-page')?.dataset.cardId === 'pb06'", '追溯返回 pb06');
    check((await val('.trace-notes textarea')) === currentNote, '原路返回：pb06 原文不串成 pb05');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.open && pinfo.text.includes('追溯当前') && !pinfo.text.includes('中间层') && pinfo.katex >= 1, '原路返回：预览仍为 pb06 自己的内容');
    await click('.trace-close', '追溯：关闭面板');
    await poll("!document.querySelector('.trace-panel')", '追溯面板关闭');

    // ---------------- 6. 跨科追溯笔记回归（math3 题库 -> stats 卡） ----------------
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 850, deviceScaleFactor: 1, mobile: false });
    await enterSubject('math3', 'm3cross');
    await js('window.__noteCheck.enterBankList();');
    await poll("!!document.querySelector('.bank-item [data-action=\"trace\"][data-arg^=\"stats:\"]')", '数三题库出现跨科统计标签');
    await click('.bank-item [data-action="trace"][data-arg^="stats:"]', '跨科追溯：从数三题库打开统计卡');
    await poll("!!document.querySelector('.trace-panel') && !!document.querySelector('.trace-page')", '跨科追溯面板打开');
    const crossTarget = await js("document.querySelector('.trace-page').dataset.cardId");
    check(!!crossTarget, '跨科追溯：取得目标统计卡');
    check((await js('window.__noteCheck.info().subject')) === 'math3', '跨科追溯：查看期间保持数三学科');
    await click('.trace-notes > summary', '跨科追溯：展开笔记');
    await poll("document.querySelector('.trace-notes')?.open === true", '跨科追溯笔记区可见');
    await openPreview('.trace-notes', '跨科追溯');
    const crossNote = '跨科追溯 $\\mu + \\sigma^2$ 与 $5';
    await fill('.trace-notes textarea', crossNote, '跨科追溯：写入统计卡笔记');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.katex >= 1 && pinfo.text.includes('跨科追溯') && pinfo.text.includes('$5'), '跨科追溯：预览渲染公式与货币文字');
    await poll(`(JSON.parse(localStorage[${L(storageKey('stats'))}]).cards[${L(crossTarget)}] || {}).notes === ${L(crossNote)}`, '跨科追溯：笔记写入统计科学习库');
    check(await js(`!localStorage[${L(storageKey('math3'))}].includes(${L(crossNote)})`), '跨科追溯：笔记不写入数三学习库');
    check(await js(`JSON.parse(localStorage[${L(storageKey('stats'))}]).cards[${L(crossTarget)}].state === 'new' && !JSON.parse(localStorage[${L(storageKey('stats'))}]).cards[${L(crossTarget)}].lastR`), '跨科追溯：写笔记不改目标卡评分状态');
    await click('.trace-close', '跨科追溯：关闭面板');
    await poll("!document.querySelector('.trace-panel')", '跨科追溯面板关闭');
    check(await js("window.__noteCheck.info().subject === 'math3' && !!document.querySelector('.bank-item')"), '跨科追溯关闭后仍停留在数三题库');
    await click('.bank-item [data-action="trace"][data-arg^="stats:"]', '跨科追溯：重新打开同一统计卡');
    await poll("document.querySelector('.trace-page')?.dataset.cardId === " + L(crossTarget), '跨科追溯重新定位');
    await click('.trace-notes > summary', '跨科追溯重开：展开笔记');
    await poll("document.querySelector('.trace-notes')?.open === true", '跨科追溯重开笔记区可见');
    check((await val('.trace-notes textarea')) === crossNote, '跨科追溯：重开后笔记原文保留');
    await openPreview('.trace-notes', '跨科追溯重开');
    pinfo = await previewInfo('.trace-notes');
    check(pinfo.katex >= 1 && pinfo.text.includes('跨科追溯'), '跨科追溯：重开后预览恢复');
    await click('.trace-close', '跨科追溯重开：关闭面板');
    await poll("!document.querySelector('.trace-panel')", '跨科追溯重开面板关闭');
    check(await js("window.__noteErrors.length === 0"), '全程无页面运行时错误');

    console.log('笔记数学预览检查：' + checks + ' 项通过。');
  } finally {
    try { cdp?.ws.close(); } catch {}
    proc.kill();
    await new Promise((resolve) => server.close(resolve));
    if (path.dirname(path.resolve(profile)) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('athena-note-preview-')) {
      try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
    }
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
