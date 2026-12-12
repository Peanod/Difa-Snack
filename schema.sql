-- Difa Snack: skema Supabase
-- Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel semua isi file ini > Run.
-- Aman dijalankan ulang.

-- 1. Tabel ---------------------------------------------------------------
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  price       integer not null default 0 check (price >= 0),
  description text not null default '',
  image_url   text,
  emoji       text not null default '🍘',
  created_at  timestamptz not null default now()
);

create table if not exists public.settings (
  key   text primary key,
  value text not null
);

-- 2. Data awal (ganti nomor WA dengan nomor usahamu, format 62..., tanpa + / spasi)
insert into public.settings (key, value) values ('wa', '6281234567890')
on conflict (key) do nothing;

insert into public.products (name, price, description, emoji)
select * from (values
  ('Keripik Pisang', 15000, 'Renyah, manis gurih. Kemasan 250 gr.', '🍌'),
  ('Basreng Pedas',  18000, 'Bakso goreng pedas daun jeruk.',       '🌶️'),
  ('Kacang Bawang',  12000, 'Gurih bawang putih, teman ngobrol.',   '🥜')
) as v(name, price, description, emoji)
where not exists (select 1 from public.products);

-- 3. Keamanan (Row Level Security) ----------------------------------------
-- Semua orang (guest) boleh MEMBACA. Hanya admin yang sudah login boleh menulis.
alter table public.products enable row level security;
alter table public.settings enable row level security;

grant select on public.products, public.settings to anon, authenticated;
grant insert, update, delete on public.products, public.settings to authenticated;

drop policy if exists "products_read"   on public.products;
drop policy if exists "products_insert" on public.products;
drop policy if exists "products_update" on public.products;
drop policy if exists "products_delete" on public.products;
create policy "products_read"   on public.products for select to anon, authenticated using (true);
create policy "products_insert" on public.products for insert to authenticated with check (true);
create policy "products_update" on public.products for update to authenticated using (true) with check (true);
create policy "products_delete" on public.products for delete to authenticated using (true);

drop policy if exists "settings_read"   on public.settings;
drop policy if exists "settings_insert" on public.settings;
drop policy if exists "settings_update" on public.settings;
drop policy if exists "settings_delete" on public.settings;
create policy "settings_read"   on public.settings for select to anon, authenticated using (true);
create policy "settings_insert" on public.settings for insert to authenticated with check (true);
create policy "settings_update" on public.settings for update to authenticated using (true) with check (true);
create policy "settings_delete" on public.settings for delete to authenticated using (true);

-- 4. Penyimpanan foto produk ------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "images_read"   on storage.objects;
drop policy if exists "images_insert" on storage.objects;
drop policy if exists "images_update" on storage.objects;
drop policy if exists "images_delete" on storage.objects;
create policy "images_read"   on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
create policy "images_insert" on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
create policy "images_update" on storage.objects for update to authenticated using (bucket_id = 'product-images') with check (bucket_id = 'product-images');
create policy "images_delete" on storage.objects for delete to authenticated using (bucket_id = 'product-images');

-- CATATAN: kebijakan di atas mengizinkan SIAPA PUN yang punya akun login untuk menulis.
-- Karena itu matikan pendaftaran publik (Authentication > Sign In / Providers > Email >
-- matikan "Allow new users to sign up") dan buat akun admin secara manual.
-- Kalau mau dikunci ke satu email, ganti 'true' pada policy tulis dengan:
--   (auth.jwt() ->> 'email') = 'emailkamu@contoh.com'
