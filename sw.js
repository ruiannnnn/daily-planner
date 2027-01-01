/* Daily Planner：把網站存在手機裡，沒網路也能打開（有網路時一律拿最新版） */
const CACHE = 'dp-v1';
const FILES = ['./', './index.html', './app.html', './camera.js', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
const WAIT = 4000;   // 打開網頁時最多等網路幾毫秒；超過就先用手機裡存的那份，不要整個畫面空白
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + url.pathname, dir = url.origin + url.pathname.replace(/[^/]*$/, ''), nav = req.mode === 'navigate';
  const saved = () => caches.match(key).then(r => r || (nav ? caches.match(dir).then(x => x || caches.match(dir + 'index.html')) : undefined));
  const net = fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {})); }
    return res;
  });
  if (!nav) { e.respondWith(net.catch(saved)); return; }
  // 網路卡住（訊號有、但一直沒回應）時，等 WAIT 就改用存好的；手機裡沒有存過才繼續等
  const slow = new Promise(ok => setTimeout(ok, WAIT)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net.catch(() => saved()), slow]).then(r => r || net));
});
