'use strict';

// เปลี่ยนชื่อ CACHE_NAME ทุกครั้งที่อัปเดตไฟล์แอป เพื่อบังคับให้เบราว์เซอร์ดึงเวอร์ชันใหม่
const CACHE_NAME = 'two-girls-pwa-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(
        CORE_ASSETS.map(url =>
          fetch(new Request(url, { cache: 'reload' }))
            .then(res => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => {})
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) {
    return;
  }

  const isHtmlNav = req.mode === 'navigate' || req.url.endsWith('/index.html');
  const fetchPromise = isHtmlNav
    ? fetch(req.url, { cache: 'no-store' })
    : fetch(req);

  event.respondWith(
    fetchPromise
      .then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(cached => cached || (isHtmlNav ? caches.match('./index.html') : undefined)))
  );
});
