-- Artikel yang lebih lengkap + tipe "Pemberitahuan" (muncul sebagai popup di website).
-- Jalankan di SQL Editor. Aman diulang.
alter table public.articles add column if not exists author text;
alter table public.articles add column if not exists tags text;
alter table public.articles add column if not exists source_url text;
alter table public.articles add column if not exists popup_from date;
alter table public.articles add column if not exists popup_until date;

alter table public.articles drop constraint if exists articles_kind_check;
alter table public.articles add constraint articles_kind_check check (kind in ('article', 'announcement', 'notice'));
