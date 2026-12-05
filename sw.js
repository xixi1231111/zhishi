/* ============================================================
   智食 · Service Worker
   纯静态、全部计算在本地完成，因此断网时功能应当完全可用。
   策略：
   - 导航请求（HTML）：网络优先，失败时回退到缓存的首页
   - 静态资源（CSS/JS/图标）：先给缓存、同时后台更新（stale-while-revalidate）
   升级版本号即可让旧缓存在 activate 阶段被整体清理。
   ============================================================ */

const VERSION = 'v1.32.0';
const CACHE = 'zhishi-' + VERSION;

// 相对路径：仓库同时用于本地静态服务器与 GitHub Pages 子路径部署
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/utils.js',
  './js/data.js',
  './js/profile.js',
  './js/engine.js',
  './js/steps.js',
  './js/app.js',
  './images/icon.svg',
  './images/icon-512.png',
  './images/icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // 逐个 add：单个资源缺失不会让整次安装失败
    await Promise.all(CORE_ASSETS.map(url =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(k => k.startsWith('zhishi-') && k !== CACHE)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 不接管跨域请求

  // 页面导航：网络优先，离线时回退缓存首页
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch (e) {
        const cached = await caches.match('./index.html') || await caches.match('./');
        return cached || new Response('离线状态下无法加载页面，请检查网络后重试。', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  // 静态资源：先给缓存，后台顺带更新
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const network = fetch(req).then(res => {
      if (res && res.ok) {
        caches.open(CACHE).then(cache => cache.put(req, res.clone())).catch(() => {});
      }
      return res;
    }).catch(() => null);
    return cached || (await network) || new Response('', { status: 504 });
  })());
});
