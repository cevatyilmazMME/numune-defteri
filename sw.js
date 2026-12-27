/* Numune defteri: dosyalar önbellekte durur, internetsiz de açılır. SURUM her derlemede değişir */
const C='numune-defteri-0cbbce8930',D=['./','icerik.bin','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(D.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('numune-defteri-')&&x!==C&&x!=='numune-defteri-yazi').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const bul=q=>caches.match(q,{ignoreSearch:true});
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.origin===location.origin){
    /* önce ağ ki güncelleme hemen gelsin; ağ 4 saniyede yanıt vermezse önbellek */
    e.respondWith((async()=>{
      const ag=fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone(),y=caches.open(C).then(c=>c.put(q,k));try{e.waitUntil(y)}catch{}}return r});
      const sure=new Promise(y=>setTimeout(async()=>{const m=await bul(q);if(m)y(m)},4000));
      try{return await Promise.race([ag,sure])}catch{return await bul(q)||(q.mode==='navigate'?await bul('./'):null)||Response.error()}
    })());
  }else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open('numune-defteri-yazi').then(async c=>{const m=await c.match(q);if(m)return m;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}));
  }
});
