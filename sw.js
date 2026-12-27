/* AgrimensorAM — funzionamento senza internet.
   Con internet prende sempre la versione nuova da GitHub; senza internet usa la copia salvata. */
const CACHE="agrimensoram-1.1b";
const FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&(x.startsWith("agrimensoram-")||x==="agrimensor-app"&&self.registration.scope.endsWith("/agrimensor/"))).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET"||new URL(r.url).origin!==self.location.origin) return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const salvata=async()=> (await c.match(r,{ignoreSearch:true}))||(r.mode==="navigate"?await c.match("./index.html"):undefined);
    const rete=fetch(r,{cache:"no-cache"}).then(n=>{ if(n&&n.ok) c.put(r,n.clone()); return n; });
    try{
      return await Promise.race([rete,new Promise((_,no)=>setTimeout(()=>no("lento"),4000))]);
    }catch(err){
      const h=await salvata(); if(h) return h;
      return rete;
    }
  })());
});
