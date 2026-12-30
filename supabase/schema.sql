-- BEASTCLAN — skema database untuk halaman admin.
-- Jalankan seluruh file ini di Supabase: SQL Editor > New query > Run.

-- ============ TABEL ANGGOTA TIM ============
-- Akun admin: user yang login via Supabase Auth dan terdaftar di tabel ini.
create table if not exists public.team_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_team_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.team_members where user_id = auth.uid());
$$;

-- ============ EVENT ============
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  location text,
  description text,
  image_url text,
  ticket_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ ARTIKEL & PENGUMUMAN ============
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  kind text not null default 'article' check (kind in ('article', 'announcement')),
  excerpt text,
  body text,
  cover_url text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ MERCHANDISE ============
create table if not exists public.merch (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_idr integer not null default 0 check (price_idr >= 0),
  description text,
  image_url text,
  buy_url text,
  stock integer,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ IZIN AKSES (GRANT) ============
-- Wajib agar Data API bisa mengakses tabel. Lihat juga supabase/grants.sql.
grant usage on schema public to anon, authenticated;
grant execute on function public.is_team_member() to anon, authenticated;
grant select on public.team_members to authenticated;
grant select on public.events, public.articles, public.merch to anon;
grant select, insert, update, delete on public.events, public.articles, public.merch to authenticated;

-- ============ ROW LEVEL SECURITY ============
alter table public.team_members enable row level security;
alter table public.events enable row level security;
alter table public.articles enable row level security;
alter table public.merch enable row level security;

-- team_members: anggota hanya bisa melihat dirinya sendiri (cukup untuk pengecekan login).
create policy "team members can read own row" on public.team_members
  for select using (user_id = auth.uid());

-- events
create policy "public read published events" on public.events
  for select using (published = true);
create policy "team read all events" on public.events
  for select using (public.is_team_member());
create policy "team write events" on public.events
  for all using (public.is_team_member()) with check (public.is_team_member());

-- articles
create policy "public read published articles" on public.articles
  for select using (published = true);
create policy "team read all articles" on public.articles
  for select using (public.is_team_member());
create policy "team write articles" on public.articles
  for all using (public.is_team_member()) with check (public.is_team_member());

-- merch
create policy "public read published merch" on public.merch
  for select using (published = true);
create policy "team read all merch" on public.merch
  for select using (public.is_team_member());
create policy "team write merch" on public.merch
  for all using (public.is_team_member()) with check (public.is_team_member());

-- ============ STORAGE UNTUK FOTO ============
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "public read media" on storage.objects
  for select using (bucket_id = 'media');
create policy "team upload media" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_team_member());
create policy "team update media" on storage.objects
  for update using (bucket_id = 'media' and public.is_team_member());
create policy "team delete media" on storage.objects
  for delete using (bucket_id = 'media' and public.is_team_member());

-- ============ CATATAN ============
-- Menambahkan anggota tim (setelah user dibuat di Authentication > Users):
--   insert into public.team_members (user_id, name)
--   values ('<uuid-user-dari-dashboard>', 'Nama Anggota');
