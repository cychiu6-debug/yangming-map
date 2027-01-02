// 陽明校區導覽：離線也能打開。有網路時一律先抓最新內容，沒有網路才用上次存的。
const V = 'ym-c22a46d60a';
const CORE = ['./', 'map.json', 'manifest.json', 'icon-192.png', 'lib/three.min.js', 'lib/OrbitControls.js', 'ground.jpg?v=12', 'road.png?v=15'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ym-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const save = (k, r) => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(k, c)).catch(() => {}); } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const page = q.mode === 'navigate', name = u.pathname.split('/').pop();
  if (page || name === 'map.json' || name === 'config.js') {
    const k = page ? './' : name;
    const net = fetch(page ? u.href : q, { cache: 'no-cache' }).then(r => save(k, r));
    const old = () => caches.match(k, { cacheName: V });
    const wait = new Promise(f => setTimeout(f, 6000)).then(old).then(r => r || net);
    e.respondWith(Promise.race([net, wait]).catch(() => old().then(r => r || Response.error())));
    return;
  }
  e.respondWith(caches.match(q, { cacheName: V }).then(r => r || fetch(q).then(x => save(q, x))));
});
