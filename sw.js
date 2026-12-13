const PREFIX = "psychiatry-2026-";
const CACHE = PREFIX+"v7.1";
const ROOT = new URL("./", self.location.href).href;
const ASSETS = ["./","./index.html","./manifest.json","./icon.svg"].map(p=>new URL(p,ROOT).href);
self.addEventListener("install", e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})));
 await self.skipWaiting();
})()));
self.addEventListener("activate", e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);
 url.hash="";url.search="";
 if(e.request.method!=="GET"||!ASSETS.includes(url.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const target=url.href===ROOT?ASSETS[1]:url.href;
  try{
   const res=await fetch(e.request,{cache:"no-cache"});
   if(res.ok){
    try{await cache.put(target,res.clone())}catch{}
    return res;
   }
   return (await cache.match(target))||res;
  }catch{return (await cache.match(target))||Response.error()}
 })());
});
