/* RadyoAI uygulama çalışanı: sayfa her zaman internetten taze gelir; bağlantı yoksa son kopya açılır.
   Şarkılara (mp3) ve diğer sitelere dokunmaz. */
const CACHE = 'radioai-app-v1';
const SHELL = ['/', '/index.html', '/radio-chat-bridge.js?v=2', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\.(mp3|mp4|m4a|wav)$/i.test(url.pathname) || req.headers.has('range')) return;
  if (url.pathname.endsWith('.json')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put('/index.html', copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('/index.html').then(r => r || caches.match('/'))));
    return;
  }
  if (SHELL.includes(url.pathname + url.search)) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req)));
  }
});
