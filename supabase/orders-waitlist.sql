-- Pencatatan pesanan merch dan daftar tunggu stok kembali.
-- Jalankan di SQL Editor setelah commerce.sql. Aman diulang.

-- ============ PESANAN ============
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'baru' check (status in ('baru', 'diproses', 'dibayar', 'dikirim', 'selesai', 'batal')),
  customer_name text not null,
  phone text not null,
  method text not null,
  address text,
  notes text,
  items jsonb not null,
  subtotal integer not null default 0,
  discount_label text,
  discount_amount integer not null default 0,
  total integer not null default 0,
  wa_message text,
  admin_note text
);

alter table public.orders enable row level security;

drop policy if exists "anyone can place order" on public.orders;
create policy "anyone can place order" on public.orders
  for insert with check (status = 'baru' and length(customer_name) between 2 and 100 and length(phone) between 8 and 20);

drop policy if exists "team manage orders" on public.orders;
create policy "team manage orders" on public.orders
  for all using (public.is_team_member()) with check (public.is_team_member());

grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;

-- ============ DAFTAR TUNGGU STOK KEMBALI ============
create table if not exists public.restock_waitlist (
  id uuid primary key default gen_random_uuid(),
  merch_id uuid not null references public.merch(id) on delete cascade,
  size text not null,
  customer_name text not null,
  phone text not null,
  created_at timestamptz not null default now(),
  notified_at timestamptz
);

alter table public.restock_waitlist enable row level security;

drop policy if exists "anyone can join waitlist" on public.restock_waitlist;
create policy "anyone can join waitlist" on public.restock_waitlist
  for insert with check (length(customer_name) between 2 and 100 and length(phone) between 8 and 20 and notified_at is null);

drop policy if exists "team manage waitlist" on public.restock_waitlist;
create policy "team manage waitlist" on public.restock_waitlist
  for all using (public.is_team_member()) with check (public.is_team_member());

grant insert on public.restock_waitlist to anon, authenticated;
grant select, update, delete on public.restock_waitlist to authenticated;
