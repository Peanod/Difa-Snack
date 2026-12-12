const CK='difa-cache',B='product-images';
const ready=typeof SUPABASE_URL==='string'&&!SUPABASE_URL.startsWith('GANTI')&&typeof supabase!=='undefined';
const sb=ready?supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let S={wa:'',items:[]},view=location.hash==='#katalog'?'cat':'home',q='',admin=false,ev=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const wa=t=>'https://wa.me/'+S.wa+(t?'?text='+encodeURIComponent(t):'');
const toast=m=>{const t=$('#toast');t.textContent=m;setTimeout(()=>{t.textContent=''},3200)};
async function load(){
  if(sb){
    try{
      const [p,s]=await Promise.all([sb.from('products').select('*').order('created_at'),sb.from('settings').select('*').eq('key','wa').maybeSingle()]);
      if(p.error)throw p.error;
      S={wa:s.data?.value||'',items:p.data.map(r=>({id:r.id,name:r.name,price:r.price,desc:r.description,img:r.image_url,emoji:r.emoji}))};
      try{localStorage.setItem(CK,JSON.stringify(S))}catch(e){}
      return;
    }catch(e){}
    try{const c=localStorage.getItem(CK);if(c){S=JSON.parse(c);toast('Offline: menampilkan data terakhir');return}}catch(e){}
  }
  if(!sb){try{const l=localStorage.getItem('difa-local');if(l){S=JSON.parse(l);return}}catch(e){}}
  try{S=await (await fetch('products.json')).json()}catch(e){}
}
const loc=()=>{try{localStorage.setItem('difa-local',JSON.stringify(S))}catch(e){throw new Error('Penyimpanan penuh, pakai foto lebih kecil')}};
function render(){
  $('#prof').classList.toggle('on',admin);
  const app=$('#app');
  if(view==='home'){
    app.innerHTML=`<section class="hero"><img src="logo.png" alt="Difa Snack"><h1>Camilan enak, langsung dari Difa Snack</h1><p>Lihat katalog atau langsung chat untuk pesan lewat WhatsApp.</p><div class="btns"><button class="btn" id="goCat">Lihat Katalog</button><a class="btn o" target="_blank" rel="noopener" href="${wa('Halo Difa Snack, saya mau tanya produk.')}">Chat WhatsApp</a></div></section>`;
    $('#goCat').onclick=()=>go('cat');return;
  }
  const list=S.items.filter(i=>(i.name+' '+i.desc).toLowerCase().includes(q.toLowerCase()));
  app.innerHTML=(admin?`<div class="adm"><p>${sb?'Mode Admin. Perubahan langsung tersimpan ke database.':'Mode Demo (Supabase belum diatur). Perubahan hanya tersimpan di perangkat ini.'}</p><div class="row"><button id="wab">Nomor WA</button><button id="out">Keluar</button></div></div>`:'')+
  `<main><div class="top"><h2>Katalog</h2><div class="row"><input class="search" id="q" placeholder="Cari produk…" value="${esc(q)}">${admin?'<button class="btn s" id="add">+ Tambah</button>':''}</div></div>`+
  (list.length?`<div class="grid">${list.map(i=>`<div class="card"><div class="ph">${i.img?`<img src="${esc(i.img)}" alt="${esc(i.name)}">`:esc(i.emoji||'🍘')}</div><div class="cb"><b>${esc(i.name)}</b><span class="pr">${rp(i.price)}</span><span class="d">${esc(i.desc)}</span><div class="row"><a class="btn s" target="_blank" rel="noopener" href="${wa('Halo Difa Snack, saya mau pesan '+i.name)}">Pesan</a>${admin?`<button class="btn o s" data-e="${esc(i.id)}">Edit</button><button class="btn o s" data-d="${esc(i.id)}">Hapus</button>`:''}</div></div></div>`).join('')}</div>`:'<div class="empty">Belum ada produk.</div>')+'</main>';
  $('#q').oninput=e=>{q=e.target.value;const p=e.target.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)};
  if(!admin)return;
  $('#add').onclick=()=>form();$('#wab').onclick=waForm;
  $('#out').onclick=async()=>{if(sb)await sb.auth.signOut();admin=false;render();toast('Kembali jadi guest')};
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>form(S.items.find(x=>x.id===b.dataset.e)));
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>del(S.items.find(x=>x.id===b.dataset.d)));
}
function go(v){view=v;try{history.replaceState(null,'',v==='cat'?'#katalog':location.pathname)}catch(e){}render();scrollTo(0,0)}
const modal=h=>{$('#modal').innerHTML=`<div class="box">${h}</div>`;$('#modal').onclick=e=>{if(e.target.id==='modal')close()}};
const close=()=>{$('#modal').innerHTML=''};
const fail=e=>toast(navigator.onLine?'Gagal: '+(e.message||'coba lagi'):'Kamu sedang offline. Sambungkan internet dulu.');
async function run(btn,fn){
  const t=btn.textContent;btn.disabled=true;btn.textContent='Menyimpan…';
  try{await fn();await load();close();render();toast('Tersimpan')}catch(e){fail(e);btn.disabled=false;btn.textContent=t}
}
function rmImg(url){try{const i=url.indexOf('/'+B+'/');if(i>-1)sb.storage.from(B).remove([url.slice(i+B.length+2)])}catch(e){}}
function form(it){
  const n=!it;it=it||{name:'',price:'',desc:'',img:'',emoji:'🍘'};let blob=null,durl='';
  modal(`<h3>${n?'Tambah':'Edit'} Produk</h3><div><label>Nama</label><input id="fn" value="${esc(it.name)}"></div><div><label>Harga (Rp)</label><input id="fp" type="number" value="${esc(it.price)}"></div><div><label>Deskripsi</label><textarea id="fd" rows="3">${esc(it.desc)}</textarea></div><div><label>Foto (opsional)</label><input id="ff" type="file" accept="image/*"></div><div class="row"><button class="btn" id="ok">Simpan</button><button class="btn o" id="no">Batal</button></div>`);
  $('#ff').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>blob=b,'image/jpeg',.78);durl=c.toDataURL('image/jpeg',.7)};im.src=r.result};r.readAsDataURL(f)};
  $('#no').onclick=close;
  $('#ok').onclick=e=>{const name=$('#fn').value.trim();if(!name){toast('Nama wajib diisi');return}
    run(e.target,async()=>{
      if(!sb){const o={id:it.id||'p'+Date.now(),name,price:Number($('#fp').value)||0,desc:$('#fd').value.trim(),img:durl||it.img||'',emoji:it.emoji||'🍘'};S.items=n?[...S.items,o]:S.items.map(x=>x.id===o.id?o:x);loc();return}
      let image_url=it.img||null;
      if(blob){const path=Date.now()+'.jpg',u=await sb.storage.from(B).upload(path,blob,{contentType:'image/jpeg'});if(u.error)throw u.error;image_url=sb.storage.from(B).getPublicUrl(path).data.publicUrl}
      const row={name,price:Number($('#fp').value)||0,description:$('#fd').value.trim(),image_url,emoji:it.emoji||'🍘'};
      const r=n?await sb.from('products').insert(row):await sb.from('products').update(row).eq('id',it.id);
      if(r.error)throw r.error;
      if(blob&&it.img)rmImg(it.img);
    })};
}
function del(it){
  modal(`<h3>Hapus produk?</h3><p>"${esc(it.name)}" akan dihapus permanen.</p><div class="row"><button class="btn" id="ok">Hapus</button><button class="btn o" id="no">Batal</button></div>`);
  $('#no').onclick=close;
  $('#ok').onclick=e=>run(e.target,async()=>{if(!sb){S.items=S.items.filter(x=>x.id!==it.id);loc();return}const r=await sb.from('products').delete().eq('id',it.id);if(r.error)throw r.error;if(it.img)rmImg(it.img)});
}
function waForm(){
  modal(`<h3>Nomor WhatsApp</h3><div><label>Format 62…, tanpa + atau spasi</label><input id="fw" value="${esc(S.wa)}"></div><div class="row"><button class="btn" id="ok">Simpan</button><button class="btn o" id="no">Batal</button></div>`);
  $('#no').onclick=close;
  $('#ok').onclick=e=>{const v=$('#fw').value.replace(/\D/g,'');if(!v){toast('Nomor tidak valid');return}
    run(e.target,async()=>{if(!sb){S.wa=v;loc();return}const r=await sb.from('settings').upsert({key:'wa',value:v});if(r.error)throw r.error})};
}
function login(){
  if(!sb){modal(`<h3>Supabase belum diatur</h3><p>Isi <b>SUPABASE_URL</b> dan <b>SUPABASE_ANON_KEY</b> di file config.js, lalu upload ulang. Langkahnya ada di README.</p><div class="row"><button class="btn" id="no">Mengerti</button></div>`);$('#no').onclick=close;return}
  modal(`<h3>Login Admin</h3><div><label>Email</label><input id="em" type="email" autocomplete="username"></div><div><label>Password</label><input id="pw" type="password" autocomplete="current-password"></div><div class="row"><button class="btn" id="ok">Masuk</button><button class="btn o" id="no">Batal</button></div>`);
  $('#no').onclick=close;$('#em').focus();
  const go_=async()=>{const r=await sb.auth.signInWithPassword({email:$('#em').value.trim(),password:$('#pw').value});
    if(r.error){toast(navigator.onLine?'Email atau password salah':'Kamu sedang offline');return}
    admin=true;close();go('cat');toast('Login admin berhasil')};
  $('#ok').onclick=go_;$('#pw').onkeydown=e=>{if(e.key==='Enter')go_()};
}
$('#home').onclick=()=>go('home');
$('#prof').onclick=async()=>{
  if(admin){toast('Kamu sudah login sebagai admin');go('cat');return}
  if(!sb){admin=true;go('cat');toast('Masuk sebagai admin (mode demo)');return}
  if(sb){try{if((await sb.auth.getSession()).data.session){admin=true;go('cat');toast('Masuk sebagai admin');return}}catch(e){}}
  login();
};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('#inst').hidden=false});
$('#inst').onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;$('#inst').hidden=true};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
(async()=>{
  await load();render();
})();
