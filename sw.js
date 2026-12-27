// 인터넷이 없어도 열리게 저장해 두고, 인터넷이 있으면 새 파일을 받아 다음에 열 때 보여 준다
const C='hsk-1';
const CORE=['./','index.html','senses.json','words.json','homophones.json','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hsk-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const font=u.host==='cdn.jsdelivr.net';if(u.origin!==location.origin&&!font)return;
  e.respondWith(caches.open(C).then(async c=>{
    const old=await c.match(e.request,{ignoreSearch:!font});
    if(font&&old)return old;
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});
    if(old){e.waitUntil(net.catch(()=>{}));return old}
    return net}))});
