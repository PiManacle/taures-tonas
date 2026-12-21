// Network first, bypassing GitHub's 10-minute browser cache (so updates arrive), cached copy when offline or the network is slow.
const PREFIX = 'taures-tonas-', CACHE = PREFIX + '3';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(e.request.url.split('?')[0], r.clone()); return r; });
    if (!cached) return net;
    return Promise.race([net.catch(() => cached), new Promise(r => setTimeout(() => r(cached), 3000))]);
  })());
});
