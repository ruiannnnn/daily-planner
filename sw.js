/* Daily Planner：把網站存在手機裡，沒網路也能打開（有網路時一律拿最新版） */
const CACHE = 'dp-v1';
const FILES = ['./', './index.html', './app.html', './camera.js', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + url.pathname;
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then(r => r || (req.mode === 'navigate' ? caches.match(url.origin + url.pathname.replace(/[^/]*$/, '') ) .then(x => x || caches.match(url.origin + url.pathname.replace(/[^/]*$/, 'index.html'))) : undefined))));
});
