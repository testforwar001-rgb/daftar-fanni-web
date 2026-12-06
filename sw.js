/* دفتر فنی — service worker: صفحه network-first (همیشه آخرین نسخه، آفلاین از کش)، فونت CDN کش می‌شود */
const V = 'df-final103';
const CORE = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  const font = /jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (!same && !font) return;
  if (font) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(x => { if (x && (x.ok || x.type === 'opaque')) c.put(r, x.clone()); return x; }))));
    return;
  }
  e.respondWith(fetch(r).then(x => { if (x && x.ok) { const y = x.clone(); caches.open(V).then(c => c.put(r, y)); } return x; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
