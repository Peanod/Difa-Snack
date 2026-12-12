# Difa Snack: Katalog PWA

Katalog makanan dengan landing page (Lihat Katalog / Chat WhatsApp), login admin lewat ikon profil di pojok kanan atas, CRUD produk (tanpa trash), dan bisa dibuka offline. Data disimpan di Supabase.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html`, `style.css`, `app.js` | Tampilan dan logika |
| `config.js` | **Isi URL dan kunci Supabase di sini** |
| `schema.sql` | Tabel, aturan keamanan, dan bucket foto untuk Supabase |
| `sw.js`, `manifest.webmanifest`, `icons/` | Bagian PWA (offline dan bisa dipasang) |
| `vendor/supabase.js` | Library Supabase (disimpan lokal supaya tetap jalan offline) |
| `products.json` | Data contoh, hanya dipakai kalau Supabase belum diisi |
| `logo.png` | Logo |

## 1. Siapkan Supabase (sekali saja)

1. Buat project di https://supabase.com lalu tunggu selesai dibuat.
2. Buka **SQL Editor > New query**, tempel seluruh isi `schema.sql`, klik **Run**. Ini membuat tabel `products` dan `settings`, aturan keamanan, dan bucket foto `product-images`. Sebelum Run, ganti nomor WA contoh (`6281234567890`) dengan nomor usahamu, format `62...` tanpa `+` atau spasi.
3. Buat akun admin: **Authentication > Users > Add user > Create new user**, isi email dan password, centang auto-confirm.
4. **Matikan pendaftaran publik**: Authentication > Sign In / Providers > Email > matikan **Allow new users to sign up**. Langkah ini penting. Tanpa ini, orang lain bisa membuat akun dan ikut mengubah katalogmu.
5. Ambil kunci: **Project Settings > API**. Salin **Project URL** dan kunci **anon / publishable**.
6. Buka `config.js`, ganti `GANTI_DENGAN_PROJECT_URL` dan `GANTI_DENGAN_ANON_KEY` dengan nilai tadi. Kunci anon aman ditaruh di sini karena dijaga aturan RLS di `schema.sql`. Jangan pernah pakai kunci `service_role` atau `secret`.

## 2. Jalankan di komputer

Jangan klik dua kali `index.html` (fitur offline tidak jalan dari file lokal). Pakai server lokal:

```
cd difa-snack-pwa
python3 -m http.server 8000
```

Buka http://localhost:8000 di Chrome.

Tes offline: F12 > **Application** > **Service Workers** > centang **Offline** > refresh. Buka halaman sekali dalam keadaan online dulu.

## 3. Taruh online (untuk dipakai di HP)

PWA butuh alamat HTTPS. Paling gampang:

- **Netlify Drop**: buka https://app.netlify.com/drop lalu seret folder ini.
- **GitHub Pages / Vercel**: upload isi folder, aktifkan hosting statis.

Buka link-nya di HP, lalu klik **Pasang aplikasi** (atau menu browser > **Tambahkan ke layar utama**).

## Cara pakai admin

**Mode demo:** selama `config.js` belum diisi, klik ikon profil langsung masuk admin tanpa login, dan data hanya tersimpan di perangkat itu. Setelah `config.js` diisi, login email dan password Supabase otomatis aktif.

Setiap kali aplikasi dibuka, kamu otomatis jadi **guest**. Klik ikon profil untuk masuk admin. Kalau sesi loginmu di perangkat itu masih berlaku, kamu langsung masuk tanpa mengetik ulang.

- Klik ikon profil > masuk dengan email dan password admin dari langkah 3.
- Muncul tombol **+ Tambah**, **Edit**, **Hapus**, dan **Nomor WA**. Perubahan langsung tersimpan di Supabase dan terlihat oleh semua pengunjung.
- Hapus bersifat permanen, tidak ada trash.
- Menambah, mengubah, dan menghapus butuh internet. Melihat katalog tetap bisa offline.

## Soal offline

Setelah katalog pernah dibuka online, daftar produk dan foto terakhir tersimpan di perangkat. Saat offline, yang tampil adalah data terakhir itu. Begitu online lagi, data diperbarui otomatis. Setelah mengubah file aplikasi, naikkan `V` di `sw.js` (misalnya `difa-v3`) supaya pengguna mendapat versi baru.

## Masalah umum

- **"Supabase belum diatur"**: `config.js` belum diisi atau belum di-upload ulang.
- **Email atau password salah**: pastikan akun dibuat lewat Authentication > Users dan sudah terkonfirmasi.
- **Gagal menyimpan (row-level security)**: `schema.sql` belum dijalankan penuh, atau kamu belum login.
- **Produk tidak muncul**: cek tabel `products` di Table Editor dan pastikan policy `products_read` ada.
