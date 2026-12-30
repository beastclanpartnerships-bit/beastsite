-- Pembaruan sistem Beastclan:
-- 1. Login admin langsung dari Supabase Auth (tanpa wajib tabel team_members)
-- 2. Kode transaksi (order_code) pada setiap pesanan
-- 3. Fungsi pencarian status pesanan publik (kode transaksi + 3 digit akhir WA)
-- Jalankan di SQL Editor Supabase. Aman dijalankan berulang (idempoten).

-- ============ 1. ADMIN LOGIN VIA SUPABASE AUTH SAJA ============
create or replace function public.is_team_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null;
$$;

create or replace function public.resolve_username(p_username text)
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select email from auth.users
  where lower(coalesce(raw_user_meta_data->>'username', '')) = lower(trim(p_username))
     or lower(email) = lower(trim(p_username))
  limit 1;
$$;

grant execute on function public.is_team_member() to anon, authenticated;
grant execute on function public.resolve_username(text) to anon, authenticated;

-- ============ 2. KODE TRANSAKSI PADA PESANAN ============
alter table public.orders add column if not exists order_code text;

create unique index if not exists orders_order_code_unique
  on public.orders (upper(order_code))
  where order_code is not null;

-- Isi kode transaksi untuk pesanan lama yang belum memilikinya.
update public.orders
set order_code = 'BC-' || to_char(created_at at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || upper(substr(replace(id::text, '-', ''), 1, 4))
where order_code is null;

-- ============ 3. PENCARIAN STATUS PESANAN PUBLIK ============
create or replace function public.lookup_order_status(p_order_code text, p_phone_last3 text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_order_code, '')));
  v_last3 text := regexp_replace(trim(coalesce(p_phone_last3, '')), '\D', '', 'g');
  v_order record;
begin
  if v_code = '' or length(v_last3) <> 3 then
    return null;
  end if;

  select
    order_code,
    status,
    created_at,
    customer_name,
    method,
    items,
    subtotal,
    discount_label,
    discount_amount,
    total,
    admin_note
  into v_order
  from public.orders
  where upper(order_code) = v_code
    and right(regexp_replace(phone, '\D', '', 'g'), 3) = v_last3
  limit 1;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'order_code', v_order.order_code,
    'status', v_order.status,
    'created_at', v_order.created_at,
    'customer_name', v_order.customer_name,
    'method', v_order.method,
    'items', v_order.items,
    'subtotal', v_order.subtotal,
    'discount_label', v_order.discount_label,
    'discount_amount', v_order.discount_amount,
    'total', v_order.total,
    'admin_note', v_order.admin_note
  );
end;
$$;

grant execute on function public.lookup_order_status(text, text) to anon, authenticated;

