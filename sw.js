/* دفتر فنی — Offline-first service worker. Never cache API or personal state responses. */
const V='df-offline-v1';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('df-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url),same=u.origin===location.origin;
 if(!same)return;
 if(u.pathname.startsWith('/api/')||/\/api(?:\/|$)/.test(u.pathname)||/auth|state|sync|backup|restore/i.test(u.pathname))return;
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(V).then(c=>c.put('./index.html',copy))}return res}).catch(()=>caches.match('./index.html')));
  return;
 }
 const staticAsset=/\.(?:js|css|png|jpg|jpeg|svg|woff2?|ttf|ico|webmanifest|json)$/i.test(u.pathname);
 if(!staticAsset)return;
 e.respondWith(caches.open(V).then(async c=>{const cached=await c.match(r);try{const fresh=await fetch(r);if(fresh&&fresh.ok)c.put(r,fresh.clone());return fresh}catch(err){if(cached)return cached;throw err}}));
});