/* 홍집사의 음향튜터 — 서비스워커 (앱 화면 오프라인 캐시) */
const V='hjs-tutor-v1';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-512-maskable.png','apple-touch-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  let url; try{url=new URL(req.url);}catch(_){return;}
  if(url.origin!==location.origin)return;                 // 외부 요청은 그대로
  if(url.pathname.includes('/audio/'))return;             // 음성: 항상 네트워크(브라우저 호환·레인지 재생)
  if(req.mode==='navigate'){                               // 화면 열기: 네트워크 우선 → 실패 시 캐시
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put('index.html',cp));return r;}).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(m=>m||fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp));}return r;})));
});
