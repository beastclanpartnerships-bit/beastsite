-- Izin akses tabel untuk Data API Supabase.
-- Proyek Supabase baru tidak otomatis membuka tabel ke role "authenticated"/"anon".
-- Jalankan file ini di SQL Editor jika muncul error "permission denied for table ...".
-- Aman dijalankan berulang kali. RLS (di schema.sql) tetap membatasi baris yang boleh diakses.

grant usage on schema public to anon, authenticated;

-- Fungsi pengecekan anggota tim
grant execute on function public.is_team_member() to anon, authenticated;

-- Anggota tim hanya perlu membaca tabelnya sendiri (dibatasi RLS)
grant select on public.team_members to authenticated;

-- Konten: publik membaca (yang sudah tayang), anggota tim membaca semua dan menulis
grant select on public.events, public.articles, public.merch to anon;
grant select, insert, update, delete on public.events, public.articles, public.merch to authenticated;
