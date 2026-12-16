const C='on-tap-v1',SHELL=['./','index.html','css/style.css','js/parser.js','js/app.js','manifest.json','data/manifest.json','assets/192.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()));
// Ưu tiên mạng, mất mạng thì dùng bản đã lưu
self.onfetch=e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r).then(x=>x||Response.error())))};
