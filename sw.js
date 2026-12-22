// 인터넷 없이도 열리도록 앱 파일을 기기에 보관합니다. 지출 내역은 다루지 않습니다.
// 앱 파일을 고쳐 다시 올리면, 다음에 켤 때 내려받아 그다음 실행부터 적용됩니다.
const PREFIX = 'budget-app-';
const CACHE = PREFIX + 'v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const key = req.mode === 'navigate' ? self.registration.scope : req.url;
  const fresh = caches.open(CACHE).then(c => fetch(key, { cache: 'no-cache' }).then(async r => {
    if (r.ok && !r.redirected) await c.put(key, r.clone());
    return r;
  }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
