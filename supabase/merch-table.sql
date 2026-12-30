-- Tabel ukuran / varian untuk merchandise (contoh: ukuran S, M, L dengan ukuran dada, panjang, dll).
-- Jalankan di SQL Editor setelah schema.sql. Aman diulang.
alter table public.merch add column if not exists spec_table jsonb;
