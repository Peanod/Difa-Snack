const V='difa-v2';
const SHELL=['./','index.html','style.css','app.js','config.js','vendor/supabase.js','manifest.webmanifest','products.json','logo.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Online: ambil terbaru lalu simpan. Offline: pakai simpanan.
// Foto produk (gambar dari Supabase Storage) ikut disimpan supaya tampil offline.
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),same=u.origin===location.origin;
  if(r.method!=='GET'||(!same&&r.destination!=='image'))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})
    .catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
