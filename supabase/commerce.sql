-- Merch profesional: stok per ukuran, diskon otomatis, kode redeem, galeri event, dan pengaturan WhatsApp.
-- Jalankan di SQL Editor setelah schema.sql, grants.sql, site.sql, dan merch-table.sql. Aman diulang.

-- ============ STOK PER UKURAN ============
create table if not exists public.merch_variants (
  id uuid primary key default gen_random_uuid(),
  merch_id uuid not null references public.merch(id) on delete cascade,
  size text not null,
  stock integer not null default 0 check (stock >= 0),
  sort_order integer not null default 0,
  unique (merch_id, size)
);
alter table public.merch_variants enable row level security;

drop policy if exists "public read variants of published merch" on public.merch_variants;
create policy "public read variants of published merch" on public.merch_variants
  for select using (exists (select 1 from public.merch m where m.id = merch_id and m.published));

drop policy if exists "team write variants" on public.merch_variants;
create policy "team write variants" on public.merch_variants
  for all using (public.is_team_member()) with check (public.is_team_member());

grant select on public.merch_variants to anon;
grant select, insert, update, delete on public.merch_variants to authenticated;

-- ============ DISKON & KODE REDEEM ============
-- code kosong = diskon otomatis (berlaku untuk semua pembeli saat periode aktif).
-- code diisi = kode redeem yang harus dimasukkan pembeli.
create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,
  kind text not null default 'percent' check (kind in ('percent', 'fixed')),
  value integer not null check (value > 0),
  min_subtotal integer not null default 0 check (min_subtotal >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists discounts_code_unique on public.discounts (upper(code)) where code is not null;

alter table public.discounts enable row level security;
drop policy if exists "team manage discounts" on public.discounts;
create policy "team manage discounts" on public.discounts
  for all using (public.is_team_member()) with check (public.is_team_member());
grant select, insert, update, delete on public.discounts to authenticated;

-- Diskon otomatis yang sedang aktif (publik, hanya data yang perlu ditampilkan).
create or replace function public.active_promo()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select jsonb_build_object('name', d.name, 'kind', d.kind, 'value', d.value, 'min_subtotal', d.min_subtotal)
    from public.discounts d
    where d.code is null and d.active
      and (d.starts_at is null or d.starts_at <= now())
      and (d.ends_at is null or d.ends_at > now())
    order by case when d.kind = 'percent' then d.value * 1000 else d.value end desc
    limit 1
  ), 'null'::jsonb);
$$;

-- Validasi kode redeem untuk subtotal tertentu. Pembeli tidak bisa melihat daftar kode.
create or replace function public.redeem_code(p_code text, p_subtotal integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  d public.discounts%rowtype;
  amount integer;
begin
  select * into d from public.discounts
  where upper(code) = upper(trim(p_code)) and active
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  limit 1;

  if not found then
    return jsonb_build_object('valid', false, 'message', 'Kode tidak valid atau sudah tidak berlaku.');
  end if;
  if p_subtotal < d.min_subtotal then
    return jsonb_build_object('valid', false, 'message', 'Minimal belanja Rp ' || to_char(d.min_subtotal, 'FM999G999G999') || ' untuk kode ini.');
  end if;

  amount := case when d.kind = 'percent' then floor(p_subtotal * d.value / 100.0)::int else least(d.value, p_subtotal) end;
  return jsonb_build_object('valid', true, 'name', d.name, 'code', upper(d.code), 'kind', d.kind, 'value', d.value, 'amount', amount);
end;
$$;

grant execute on function public.active_promo() to anon, authenticated;
grant execute on function public.redeem_code(text, integer) to anon, authenticated;

-- ============ GALERI FOTO EVENT ============
create table if not exists public.event_photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.event_photos enable row level security;

drop policy if exists "public read photos of published events" on public.event_photos;
create policy "public read photos of published events" on public.event_photos
  for select using (exists (select 1 from public.events e where e.id = event_id and e.published));

drop policy if exists "team write event photos" on public.event_photos;
create policy "team write event photos" on public.event_photos
  for all using (public.is_team_member()) with check (public.is_team_member());

grant select on public.event_photos to anon;
grant select, insert, update, delete on public.event_photos to authenticated;

-- ============ PENGATURAN WHATSAPP ============
insert into public.site_settings (key, value)
values ('whatsapp_number', '6289514540730')
on conflict (key) do nothing;
