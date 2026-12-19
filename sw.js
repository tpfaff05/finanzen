const C="finanzen-v9";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:"reload"}).then(r=>c.put(u,r))))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=="finanzen-flags").map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const same=new URL(e.request.url).origin===location.origin;
  const req=same?new Request(e.request,{cache:"no-cache"}):e.request;
  e.respondWith(fetch(req).then(r=>{if(r.ok||r.type==="opaque"){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
});
self.addEventListener("periodicsync",e=>{
  if(e.tag!=="monatsende")return;
  e.waitUntil((async()=>{
    const n=new Date(),last=new Date(n.getFullYear(),n.getMonth()+1,0).getDate();
    if(n.getDate()!==last)return;
    const key="/__notified-"+n.getFullYear()+"-"+(n.getMonth()+1),c=await caches.open("finanzen-flags");
    if(await c.match(key))return;
    await self.registration.showNotification("Zeit für den Kontoabgleich",{body:"Vergleich kurz deine Konten mit der Bank-App.",icon:"icon-192.png",badge:"icon-192.png",tag:"monatsende"});
    await c.put(key,new Response("1"));
  })());
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("./#abgleich"))});
