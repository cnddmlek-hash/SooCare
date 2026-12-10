/* Service worker — SooCare app shell cache
   캐시 이름을 바꾸면(bump) 새 버전이 즉시 배포됩니다.
   admin.html / admin.js / admin.css 는 캐시하지 않습니다(항상 최신). */
const CACHE = 'soocare-v29';
const ASSETS = [
  './',
  './index.html',
  './config.js',
  './assets/style.css',
  './assets/mascots.js',
  './assets/sakura.svg',
  './app.js',
  './manifest.json',
  './favicon.ico',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isAdmin = /\/admin\.(html|js|css)$/.test(url.pathname);
  const isConfig = /\/config\.js$/.test(url.pathname);

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => {
        if (url.pathname.endsWith('/admin.html')) {
          return new Response('오프라인 상태입니다. 연결 후 다시 열어 주세요.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
        return caches.match('./index.html');
      })
    );
    return;
  }

  /* 관리자 화면 파일은 캐시하지 않는다 — 항상 서버의 최신본 */
  if (isAdmin) {
    event.respondWith(fetch(req));
    return;
  }

  if (isConfig) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => hit);
    })
  );
});
