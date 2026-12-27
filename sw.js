const base=new URL(self.registration.scope);
const entry=new URL('./index.html',base).href;
const prefix='house-of-ende:'+base.pathname+':';
const name=prefix+'house-gallery-xviii-what-we-hold-01';
const assets=['./full.webp','./mark.webp','./leaves.webp','./wind.js?v=4','./view.js?v=10','./about.js?v=13','./about.css','./house-works.webp','./house.woff','./jost.woff','./mark-detail.webp','./full-detail.webp','./notes/river-light/','./notes/river-light/index.html','./notes/river-light/signature.webp','./index.html','./house-notes.css','./house-notes.js','./notes/the-square-tree/','./notes/the-square-tree/index.html','./notes/the-square-tree/signature.webp','./art/square-tree.webp?v=riverlight-20261224','./art/dust-bowl.png','./art/indiana-avenue-streetcar.png','./art/brothers-ferguson.png','./art/orchid.webp','./art/flower-girl.png','./art/au-naturel.png','./art/oracle.png','./art/trbzmn-2.webp','./art/trbzmn-3.webp','./art/trbzmn-six-inlay.svg','./art/trbzmn-the-six-locked.webp','./art/trbzmn-threshold-locked.webp','./manifest.webmanifest','./favicon.ico','./icons/house-e-v4-192.png','./icons/house-e-v4-512.png','./icons/house-e-v4-maskable-512.png','./icons/house-e-v4-apple-touch.png'].map(p=>new URL(p,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(assets.map(url=>new Request(url,{cache:"reload"})));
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
 const note=new URL(u.pathname.startsWith(new URL('./notes/the-square-tree/',base).pathname)?'./notes/the-square-tree/':'./notes/river-light/',base);
 const isLetter=request.mode==='navigate'&&(u.pathname===note.pathname||u.pathname===new URL('index.html',note).pathname);
 if(!isEntry&&!isLetter&&!assets.includes(u.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(name);
  try{const response=await fetch(request);if(response.ok||!isLetter||response.status<500)return response;throw Error('Letter temporarily unavailable');}
  catch(err){const saved=await cache.match(isEntry?entry:isLetter?note.href:request);if(saved)return saved;throw err;}
 })());
});

