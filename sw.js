/* عيادة تَبسم: يعمل بدون إنترنت، ويجلب أحدث نسخة عند توفر الإنترنت */
const C='tabasam-v33';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'];
/* الصفحة: أحدث نسخة إذا وصلت خلال 3 ثوانٍ، وإلا النسخة المحفوظة فوراً مع إكمال التنزيل في الخلفية للفتح القادم */
function pageRes(e, u) {
  const net = fetch(u.origin + u.pathname + u.search, { cache: u.search ? 'no-store' : 'no-cache' }).then(async r => {
    if (!r.ok) throw r;
    const b = await r.blob(), mk = () => new Response(b, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    const c = await caches.open(C); await c.put('index.html', mk()); return mk();
  });
  e.waitUntil(net.catch(() => {}));
  if (u.search && e.request.mode !== 'navigate') return net.catch(() => Response.error());
  return caches.match('index.html').then(old => old && !navigator.onLine ? old : old
    ? Promise.race([net.catch(() => old.clone()), new Promise(k => setTimeout(() => k(old.clone()), 3000))])
    : net.catch(r => r instanceof Response ? r : Response.error()));
}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{await c.addAll(CORE.map(x=>new Request(x,{cache:'reload'})));await c.add('xlsx.full.min.js').catch(()=>{});for(const u of LIBS){try{const r=await fetch(u,{mode:'no-cors'});await c.put(u,r)}catch(x){}}}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url);
  if(u.hostname.endsWith('googleapis.com')||u.hostname==='accounts.google.com')return;
  if(u.origin===location.origin){
    if(/\/(index\.html)?$/.test(u.pathname)){e.respondWith(pageRes(e,u));return}
    // الشبكة أولاً: أحدث نسخة عند وجود الإنترنت، والنسخة المحفوظة بدونه
    e.respondWith(fetch(q,{cache:'no-store'}).then(r=>{if(r.ok&&!u.search){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
    return;
  }
  if(u.hostname==='cdnjs.cloudflare.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(q).then(r=>r||fetch(q).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(q,cp));return n})));
  }
});
