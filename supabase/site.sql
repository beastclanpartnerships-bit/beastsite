-- Konten beranda yang bisa diatur dari admin: postingan Instagram dan foto hero/manifesto.
-- Jalankan di SQL Editor setelah schema.sql dan grants.sql. Aman dijalankan berulang kali.

-- ============ POSTINGAN INSTAGRAM ============
create table if not exists public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  post_url text not null,
  caption text,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.instagram_posts enable row level security;

drop policy if exists "public read published instagram" on public.instagram_posts;
create policy "public read published instagram" on public.instagram_posts
  for select using (published = true);

drop policy if exists "team read all instagram" on public.instagram_posts;
create policy "team read all instagram" on public.instagram_posts
  for select using (public.is_team_member());

drop policy if exists "team write instagram" on public.instagram_posts;
create policy "team write instagram" on public.instagram_posts
  for all using (public.is_team_member()) with check (public.is_team_member());

grant select on public.instagram_posts to anon;
grant select, insert, update, delete on public.instagram_posts to authenticated;

-- Postingan awal (sama dengan yang sebelumnya ada di kode), bisa diubah dari admin.
insert into public.instagram_posts (post_url, caption, sort_order, published)
select 'https://www.instagram.com/p/DeE2_dukjLF/', 'Postingan awal', 0, true
where not exists (select 1 from public.instagram_posts);

-- ============ PENGATURAN SITUS (FOTO HERO & MANIFESTO) ============
create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "public read site settings" on public.site_settings;
create policy "public read site settings" on public.site_settings
  for select using (true);

drop policy if exists "team write site settings" on public.site_settings;
create policy "team write site settings" on public.site_settings
  for all using (public.is_team_member()) with check (public.is_team_member());

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
