const C='notest-v1.1',FILES=['./','index.html','manifest.webmanifest','icon-152.png','icon-167.png','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
// tutti i file o niente: se il download si interrompe resta in uso la versione di prima, completa
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// si cancellano solo le proprie copie vecchie, mai quelle delle altre app sullo stesso indirizzo
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(trumpetest|notest)-/.test(n)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// prima la rete, cosi' gli aggiornamenti arrivano; dopo 3 secondi, o senza rete, la copia salvata
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const net=fetch(r).then(async res=>{if(res.ok){const c=await caches.open(C);await c.put(r,res.clone())}return res});e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const hit=await(await caches.open(C)).match(r,{ignoreSearch:true});if(!hit)return net;return Promise.race([net.then(x=>x.ok?x:hit),new Promise(ok=>setTimeout(()=>ok(hit),3000))]).catch(()=>hit)})())});
