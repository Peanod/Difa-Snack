// Isi dari Supabase Dashboard > Project Settings > API (atau tombol "Connect").
// Kunci "anon / publishable" memang aman ditaruh di sini karena dijaga RLS (lihat schema.sql).
// JANGAN pernah memakai kunci "service_role" / "secret" di file ini.
const SUPABASE_URL = "GANTI_DENGAN_PROJECT_URL";
const SUPABASE_ANON_KEY = "GANTI_DENGAN_ANON_KEY";
