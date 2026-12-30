-- Analitik sederhana: kunjungan halaman dan klik tombol (tiket, beli), dengan kode negara.
-- Jalankan di SQL Editor setelah schema.sql. Aman dijalankan berulang kali.
-- Tidak menyimpan IP atau data pribadi, hanya kode negara dua huruf.

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('view', 'click')),
  path text not null,
  item text,
  country text not null default 'XX',
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_created_idx on public.analytics_events (created_at);

alter table public.analytics_events enable row level security;

drop policy if exists "anyone can record analytics" on public.analytics_events;
create policy "anyone can record analytics" on public.analytics_events
  for insert with check (kind in ('view', 'click') and length(path) <= 200);

drop policy if exists "team read analytics" on public.analytics_events;
create policy "team read analytics" on public.analytics_events
  for select using (public.is_team_member());

grant insert on public.analytics_events to anon, authenticated;
grant select on public.analytics_events to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- Ringkasan untuk dashboard. Hanya anggota tim yang boleh memanggilnya.
create or replace function public.analytics_summary(period_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  since timestamptz := now() - make_interval(days => period_days);
  result jsonb;
begin
  if not public.is_team_member() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'views', (select count(*) from public.analytics_events where kind = 'view' and created_at >= since),
    'clicks', (select count(*) from public.analytics_events where kind = 'click' and created_at >= since),
    'daily', coalesce((
      select jsonb_agg(to_jsonb(d) order by d.day) from (
        select to_char(created_at at time zone 'Asia/Jakarta', 'YYYY-MM-DD') as day,
               count(*) filter (where kind = 'view') as views,
               count(*) filter (where kind = 'click') as clicks
        from public.analytics_events
        where created_at >= since
        group by 1
      ) d
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(to_jsonb(c)) from (
        select country, count(*) as views
        from public.analytics_events
        where kind = 'view' and created_at >= since
        group by country order by views desc limit 10
      ) c
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(to_jsonb(p)) from (
        select path, count(*) as views
        from public.analytics_events
        where kind = 'view' and created_at >= since
        group by path order by views desc limit 10
      ) p
    ), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(to_jsonb(i)) from (
        select item, count(*) as clicks
        from public.analytics_events
        where kind = 'click' and item is not null and created_at >= since
        group by item order by clicks desc limit 10
      ) i
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

grant execute on function public.analytics_summary(int) to authenticated;
