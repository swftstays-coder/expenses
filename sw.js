// Opens the page from the phone when the internet is weak or off. Newest page first, saved copy after 4 seconds.
const C='swft-3', F=['./','icon-180.png','icon-512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.search.startsWith('?chk='))return; // ?chk= is the page asking if it is still the newest
  const key=e.request.mode==='navigate'?'./':e.request;
  const net=fetch(e.request).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{const old=await caches.match(key);if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})());
});
