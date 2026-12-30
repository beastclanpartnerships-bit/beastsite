-- Keamanan & pencatatan aktivitas admin. Jalankan di SQL Editor setelah file-file sebelumnya. Aman diulang.

-- ============ LOGIN DENGAN USERNAME ============
alter table public.team_members add column if not exists username text;
alter table public.team_members add column if not exists login_email text;
create unique index if not exists team_members_username_unique on public.team_members (lower(username)) where username is not null;

-- Mengubah username menjadi email login. Hanya mengembalikan email, tidak membuka daftar tim.
create or replace function public.resolve_username(p_username text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select login_email from public.team_members
  where lower(username) = lower(trim(p_username)) and login_email is not null
  limit 1;
$$;
grant execute on function public.resolve_username(text) to anon, authenticated;

-- ============ RATE LIMIT ============
create table if not exists public.rate_limits (
  key text primary key,
  hits integer not null default 0,
  window_start timestamptz not null default now()
);
alter table public.rate_limits enable row level security; -- tanpa policy: hanya bisa lewat fungsi di bawah

create or replace function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.rate_limits%rowtype;
begin
  insert into public.rate_limits as rl (key, hits, window_start)
  values (p_key, 1, now())
  on conflict (key) do update set
    hits = case when rl.window_start < now() - make_interval(secs => p_window_seconds) then 1 else rl.hits + 1 end,
    window_start = case when rl.window_start < now() - make_interval(secs => p_window_seconds) then now() else rl.window_start end
  returning * into r;
  return r.hits <= p_max;
end;
$$;
grant execute on function public.hit_rate_limit(text, integer, integer) to anon, authenticated;

-- ============ LOG AKTIVITAS ADMIN ============
-- Tidak ada policy update/delete: catatan tidak bisa diubah atau dihapus dari panel.
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid,
  actor_name text,
  ip text,
  action text not null,
  entity text,
  entity_id text,
  summary text
);
create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);

alter table public.audit_logs enable row level security;
drop policy if exists "team read audit" on public.audit_logs;
create policy "team read audit" on public.audit_logs for select using (public.is_team_member());
drop policy if exists "team insert audit" on public.audit_logs;
create policy "team insert audit" on public.audit_logs for insert with check (public.is_team_member());

grant select, insert on public.audit_logs to authenticated;
grant usage on all sequences in schema public to authenticated;

-- ============ STOK: PENYESUAIAN ATOMIK ============
-- Dipakai saat pesanan ditandai Selesai (stok berkurang) atau dibatalkan dari Selesai (stok kembali).
create or replace function public.bump_stock(p_merch uuid, p_size text, p_delta integer)
returns void
language sql
security invoker
as $$
  update public.merch_variants set stock = greatest(0, stock + p_delta)
  where merch_id = p_merch and size = p_size;
$$;
grant execute on function public.bump_stock(uuid, text, integer) to authenticated;

-- ============ PESANAN: PENANDA STOK SUDAH DIKURANGI ============
alter table public.orders add column if not exists stock_applied boolean not null default false;

-- ============ CONTOH PENGGUNA ============
-- Setelah membuat user di Authentication > Users, tambahkan:
-- insert into public.team_members (user_id, name, username, login_email)
-- values ('<uuid>', 'Nama Admin', 'username', 'email-login@contoh.com');
-- Username boleh huruf kecil, angka, titik, strip, garis bawah (3–50 karakter).
