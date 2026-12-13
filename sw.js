const C='nube-v7',D='nube-data',A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','fonts/nunito-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==D).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
// Red primero con límite de 3 s: con internet lento o sin él abre al instante desde la copia guardada
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
if(r.method!=='GET'||u.origin!==location.origin||/\.apk$/.test(u.pathname))return;
e.respondWith((async()=>{const c=await caches.open(C),net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});
try{return await Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))])}
catch(x){return(await c.match(r,{ignoreSearch:true}))||(await c.match('index.html'))||net}})())});
// Recordatorios: la app guarda las cuotas pendientes en 'nube-data' y aquí se leen aunque la app esté cerrada
const p=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
async function recordar(){const r=await(await caches.open(D)).match('reminders.json');if(!r)return;
const l=await r.json(),h=ymd(new Date()),m=ymd(new Date(Date.now()+864e5)),d=l.filter(x=>x.d<=m);if(!d.length)return;
const a=d.filter(x=>x.d<h).length,b=d.filter(x=>x.d==h).length,c=d.filter(x=>x.d==m).length,t=[];
if(a)t.push(a+' vencida'+(a>1?'s':''));if(b)t.push(b+' hoy');if(c)t.push(c+' mañana');
await self.registration.showNotification('Cuotas por pagar',{body:t.join(' · '),icon:'icon-192.png',badge:'icon-192.png',tag:'cuotas-'+h})}
self.addEventListener('periodicsync',e=>{if(e.tag=='actualizar')e.waitUntil(caches.open(C).then(c=>c.addAll(A)));if(e.tag=='recordatorios')e.waitUntil(recordar())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
