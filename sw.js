// Permite abrir la app sin internet. Con internet, siempre busca primero la versión nueva.
const C='ledger-1',F=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ledger-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),k=e.request.mode==='navigate'?'index.html':e.request;
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(k,r.clone());return r});
    const old=await c.match(k); if(!old)return net; net.catch(()=>{});
    return Promise.race([net,new Promise(r=>setTimeout(()=>r(old),2500))]).then(r=>r.ok?r:old).catch(()=>old);
  })());
});
