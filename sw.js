/* يخزّن هيكل التطبيق فقط. طلبات Supabase والمزامنة لا تُخزَّن أبداً (تحتاج إنترنت). */
const V='trkiz-shell-v23',SHELL=['./','index.html','style.css','script.js','features.js','heroes.js','dash.js','pages.js','pages2.js','extras.js','i18n.js','config.js','supabase.js','account.js','native.js','manifest.json','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
