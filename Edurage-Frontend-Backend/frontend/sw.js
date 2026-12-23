const cacheName = 'edurage-web-v4';
const shell = [
  './', 'index.html', 'app.js', 'register.js', 'sync.js', 'style.css',
  'manifest.webmanifest', 'icon192.png', 'icon512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(shell);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    for (const key of keys) {
      if (key.startsWith('edurage-shell-') && key !== cacheName) await caches.delete(key);
    }
    await clients.claim();
  })());
});

// Student data goes through sync.js. Never cache API responses here.
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(request, {ignoreSearch:true});
    if (saved) return saved;
    try {
      return await fetch(request);
    } catch {
      return request.mode === 'navigate' ? cache.match('./') : Response.error();
    }
  })());
});
