/*
 * Service Worker：缓存应用与 KaTeX，实现离线可用
 * 说明：仅在 http(s) 环境下生效（file:// 下浏览器不注册 SW）。
 */
const VERSION = 'ms3-v218';
const APP_CACHE = VERSION + '-app';
const KATEX_CACHE = VERSION + '-katex';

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

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(APP_CACHE).then(function (cache) {
      // 逐条 add，并强制 cache: 'reload' 回源。cache.addAll 用默认 cache 模式，会命中
      // HTTP 缓存——GitHub Pages 的静态资源带 max-age，发版后可能把旧 app.js / data
      // 预缓存进来，用户拿到的「新版本」里跑的还是旧代码。
      // 单条失败不阻塞安装：少一个图标不该让整次 SW 更新失败。
      return Promise.all(APP_ASSETS.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k.indexOf(VERSION) === -1; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // KaTeX（本地或 CDN）：缓存优先 + 后台更新（首次联网加载后即可离线）
  if (/katex/i.test(url.href)) {
    e.respondWith(
      caches.match(req).then(function (cached) {
        const network = fetch(req).then(function (resp) {
          if (resp && (resp.status === 200 || resp.type === 'opaque')) {
            const clone = resp.clone();
            caches.open(KATEX_CACHE).then(function (c) { c.put(req, clone); });
          }
          return resp;
        }).catch(function () { return cached; });
        return cached || network;
      })
    );
    return;
  }

  // 页面导航：网络优先，回退缓存
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (resp) {
        const clone = resp.clone();
        caches.open(APP_CACHE).then(function (c) { c.put('./index.html', clone); });
        return resp;
      }).catch(function () {
        return caches.match('./index.html').then(function (cached) {
          return cached || caches.match(req);
        });
      })
    );
    return;
  }

  // 其他静态资源（app.js / style.css / data/*.js / 图标等）：缓存优先 + 后台更新
  // T180：原来一律网络优先，在线刷新时 30+ 个文件仍要逐个回源，首屏被 4.55 MB 数据文件拖住。
  // 现在命中缓存即刻返回，网络请求只负责把新版本写回缓存、不阻塞渲染（stale-while-revalidate）。
  // 发版时 VERSION 必须 bump：activate 会清掉所有不含新版本号的缓存并重新预缓存，
  // 所以「缓存优先」不会让用户永远停在旧数据上。
  // 匹配时忽略 query：预缓存的是规范路径（./app.js），页面请求带 ?v=117——
  // Cache API 默认把两者当不同 key，不 ignoreSearch 就等于预缓存从未命中过。
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      const network = fetch(req).then(function (resp) {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          // 回写也用规范 key：否则每发一版就在缓存里多一份只有 query 不同的副本。
          const key = new Request(url.origin + url.pathname);
          caches.open(APP_CACHE).then(function (c) { c.put(key, clone); });
        }
        return resp;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
