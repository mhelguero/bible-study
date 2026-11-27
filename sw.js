// Service worker: lets the app be installed and open without a connection.
// Network first, so updates show up as soon as they are published; whatever the app loads from this site is
// kept, so it is there next time there is no signal. The "Download offline version" button fills the
// 'bsc-offline' cache with the World English Bible, Matthew Henry and the classic commentaries in one go.
const APP = 'bsc-app-v1';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('bsc-app-') && k !== APP).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // Bible text, fonts, Enduring Word: browser as usual
  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) {
        const copy = res.clone();
        // keep it in the offline download if it is part of it, otherwise in the app cache
        caches.open('bsc-offline').then(async off => (await off.match(req)) ? off.put(req, copy) : caches.open(APP).then(c => c.put(req, copy)));
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') return (await caches.match('index.html')) || (await caches.match('./'));
      throw err;
    }
  })());
});
