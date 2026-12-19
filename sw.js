const base=new URL(self.registration.scope);
const entry=new URL('./index.html','./art/square-tree.webp','./art/dust-bowl.png','./art/indiana-avenue.png','./art/brothers-ferguson.png','./art/orchid.webp','./art/flower-girl.png','./art/au-naturel.png','./art/oracle.png',base).href;
const prefix='house-of-ende:'+base.pathname+':';
const name=prefix+'launch-gallery-c-me-01';
const assets=['./index.html','./art/square-tree.webp','./art/dust-bowl.png','./art/indiana-avenue.png','./art/brothers-ferguson.png','./art/orchid.webp','./art/flower-girl.png','./art/au-naturel.png','./art/oracle.png','./manifest.webmanifest','./favicon.ico','./icons/house-e-v4-192.png','./icons/house-e-v4-512.png','./icons/house-e-v4-maskable-512.png','./icons/house-e-v4-apple-touch.png'].map(p=>new URL(p,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(assets);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==base.origin)return;
 const isEntry=request.mode==='navigate'&&(u.pathname===base.pathname||u.pathname===new URL(entry).pathname);
 if(!isEntry&&!assets.includes(u.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(name);
  try{return await fetch(request);}
  catch(err){const saved=await cache.match(isEntry?entry:request);if(saved)return saved;throw err;}
 })());
});
