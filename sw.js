/*
 * Service Worker：缓存应用与 KaTeX，实现离线可用
 * 说明：仅在 http(s) 环境下生效（file:// 下浏览器不注册 SW）。
 */
const VERSION = 'ms3-v223';
const PREFIX = 'athena:' + self.registration.scope + ':';
const APP_CACHE = PREFIX + VERSION;

const APP_ASSETS = [
  './',
  './index.html',
  './style.css',
  './linear-preview.css',
  './app.js',
  './fonts/inter-latin.woff2',
  './fonts/inter-latin-ext.woff2',
  './data/math3.js',
  './data/econ.js',
  './data/stats.js',
  './data/politics.js',
  './data/en.js',
  './data/corp.js',
  './data/inv.js',
  './data/macro.js',
  './data/interview.js',
  './data/metrics.js',
  './data/dsa.js',
  './data/research.js',
  './data/games.js',
  './data/cognition.js',
  './data/music.js',
  './data/poem.js',
  './data/py.js',
  './data/mon.js',
  './data/fsa.js',
  './data/sishu.js',
  './data/acct.js',
  './data/clang.js',
  './data/cppl.js',
  './data/java.js',
  './data/js.js',
  './data/rust.js',
  './data/ai.js',
  './data/social.js',
  './data/jp.js',
  './data/kr.js',
  './data/fr.js',
  './data/es.js',
  './data/wujing.js',
  './data/xingce.js',
  './data/shenlun.js',
  './data/link_candidates.js',
  './data/principles.js',
  './data/subject-guides.js',
  './data/app-help.js',
  './data/importance.js',
  './data/bank_math3.js',
  './data/bank_econ.js',
  './data/bank_stats.js',
  './data/bank_games.js',
  './data/bank_dsa.js',
  './data/bank_corp.js',
  './data/bank_macro.js',
  './data/bank_inv.js',
  './data/bank_mon.js',
  './data/bank_metrics.js',
  './data/bank_acct.js',
  './data/bank_fsa.js',
  './data/bank_cognition.js',
  './manifest.webmanifest',
  './manifest-linear.webmanifest',
  './katex/katex.min.js',
  './katex/katex.min.css',
  './katex/fonts/KaTeX_AMS-Regular.woff2',
  './katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  './katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  './katex/fonts/KaTeX_Fraktur-Bold.woff2',
  './katex/fonts/KaTeX_Fraktur-Regular.woff2',
  './katex/fonts/KaTeX_Main-Bold.woff2',
  './katex/fonts/KaTeX_Main-BoldItalic.woff2',
  './katex/fonts/KaTeX_Main-Italic.woff2',
  './katex/fonts/KaTeX_Main-Regular.woff2',
  './katex/fonts/KaTeX_Math-BoldItalic.woff2',
  './katex/fonts/KaTeX_Math-Italic.woff2',
  './katex/fonts/KaTeX_SansSerif-Bold.woff2',
  './katex/fonts/KaTeX_SansSerif-Italic.woff2',
  './katex/fonts/KaTeX_SansSerif-Regular.woff2',
  './katex/fonts/KaTeX_Script-Regular.woff2',
  './katex/fonts/KaTeX_Size1-Regular.woff2',
  './katex/fonts/KaTeX_Size2-Regular.woff2',
  './katex/fonts/KaTeX_Size3-Regular.woff2',
  './katex/fonts/KaTeX_Size4-Regular.woff2',
  './katex/fonts/KaTeX_Typewriter-Regular.woff2',

  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.png',
  './assets/subject_icon/icon-math.svg',
  './assets/subject_icon/icon-economics.svg',
  './assets/subject_icon/icon-statistics.svg',
  './assets/subject_icon/icon-politics.svg',
  './assets/subject_icon/icon-en.svg',
  './assets/subject_icon/icon-corp.svg',
  './assets/subject_icon/icon-inv.svg',
  './assets/subject_icon/icon-macro.svg',
  './assets/subject_icon/icon-interview.svg',
  './assets/subject_icon/icon-metrics.svg',
  './assets/subject_icon/icon-dsa.svg',
  './assets/subject_icon/icon-research.svg',
  './assets/subject_icon/icon-games.svg',
  './assets/subject_icon/icon-cognition.svg',
  './assets/subject_icon/icon-music.svg',
  './assets/subject_icon/icon-poem.svg',
  './assets/subject_icon/icon-py.svg',
  './assets/subject_icon/icon-mon.svg',
  './assets/subject_icon/icon-fsa.svg',
  './assets/subject_icon/icon-sishu.svg',
  './assets/subject_icon/icon-acct.svg',
  './assets/subject_icon/icon-clang.svg',
  './assets/subject_icon/icon-cppl.svg',
  './assets/subject_icon/icon-java.svg',
  './assets/subject_icon/icon-js.svg',
  './assets/subject_icon/icon-rust.svg',
  './assets/subject_icon/icon-ai.svg',
  './assets/subject_icon/icon-social.svg',
  './assets/subject_icon/icon-jp.svg',
  './assets/subject_icon/icon-kr.svg',
  './assets/subject_icon/icon-fr.svg',
  './assets/subject_icon/icon-es.svg',
  './assets/subject_icon/icon-wujing.svg',
  './assets/subject_icon/icon-xingce.svg',
  './assets/subject_icon/icon-shenlun.svg',
  './assets/countdown.webp',
  './assets/wrong-done.webp',
  './assets/all-clear.webp',
  './assets/empty-search.webp',
  './assets/empty-wrong.webp',
  './assets/learn-done.webp',
  './assets/stats-growing.webp',
  './assets/empty-focus-tree.png',
  './assets/empty-help-search.png'
];

// 仅接管当前部署目录内的清单资源。同步、编辑器、跨源请求不经过应用缓存。
const assets = new Set(APP_ASSETS.map(path => new URL(path, self.registration.scope).href));
const shell = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    // 核心文件成批提交。任一缺失时保留正在服务的旧版本，避免半套题库离线生效。
    const core = APP_ASSETS.filter(p => !/^\.\/(icons|assets)\//.test(p) && p !== './');
    await cache.addAll(core.map(p => new Request(p, {cache:'reload'})));
    await Promise.all(APP_ASSETS.filter(p => /^\.\/(icons|assets)\//.test(p))
      .map(p => cache.add(new Request(p,{cache:'reload'})).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => (k.startsWith(PREFIX) && k !== APP_CACHE) ||
      /^ms3-v\d+-(app|katex)$/.test(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('authorization') || req.headers.has('range')) return;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  if (!assets.has(url.href)) return;
  const key = url.href === self.registration.scope ? shell : url.href;
  // 同一版本只读同一套资源。更新由注册时的 SW 版本检查触发。
  e.respondWith((async () => {
    const cache = await caches.open(APP_CACHE);
    const hit = await cache.match(key);
    if (hit) return hit;
    const response = await fetch(req);
    if (response.status === 200 && !response.redirected) {
      try { await cache.put(key,response.clone()); } catch { /* 配额不足仍可在线使用 */ }
    }
    return response;
  })());
});
