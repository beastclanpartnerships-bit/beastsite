import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { contentTypes } from "@/lib/admin/config";

export const dynamic = "force-dynamic";

type Summary = {
  views: number;
  clicks: number;
  daily: { day: string; views: number; clicks: number }[];
  countries: { country: string; views: number }[];
  pages: { path: string; views: number }[];
  items: { item: string; clicks: number }[];
};

const PERIODS = [7, 30, 90];

function countryName(code: string) {
  if (code === "XX") return "Tidak diketahui (lokal)";
  try {
    return new Intl.DisplayNames(["id"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function flag(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));
}

// Daftar tanggal (zona WIB) dari hari terlama ke terbaru, supaya hari tanpa data tetap tampil nol.
function dayRange(days: number) {
  const jakarta = Date.now() + 7 * 3600 * 1000;
  return Array.from({ length: days }, (_, i) =>
    new Date(jakarta - (days - 1 - i) * 86400000).toISOString().slice(0, 10)
  );
}

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: daysParam } = await searchParams;
  const days = PERIODS.includes(Number(daysParam)) ? Number(daysParam) : 30;

  const supabase = await createClient();
  const [{ data: summaryData, error: summaryError }, counts] = await Promise.all([
    supabase.rpc("analytics_summary", { period_days: days }),
    Promise.all(
      contentTypes.map(async (t) => {
        const { count } = await supabase.from(t.key).select("*", { count: "exact", head: true });
        const { count: live } = await supabase.from(t.key).select("*", { count: "exact", head: true }).eq("published", true);
        return { ...t, count: count ?? 0, live: live ?? 0 };
      })
    )
  ]);

  const summary = summaryData as Summary | null;

  // Ubah id item klik menjadi judul yang mudah dibaca.
  const titles = new Map<string, string>();
  if (summary?.items?.length) {
    const [ev, mer] = await Promise.all([
      supabase.from("events").select("id, title"),
      supabase.from("merch").select("id, name")
    ]);
    ev.data?.forEach((r) => titles.set(`event:${r.id}`, `Event: ${r.title}`));
    mer.data?.forEach((r) => titles.set(`merch:${r.id}`, `Merch: ${r.name}`));
  }

  const daily = dayRange(days).map((day) => {
    const hit = summary?.daily.find((d) => d.day === day);
    return { day, views: hit?.views ?? 0, clicks: hit?.clicks ?? 0 };
  });
  const maxDaily = Math.max(1, ...daily.map((d) => Math.max(d.views, d.clicks)));
  const maxCountry = Math.max(1, ...(summary?.countries ?? []).map((c) => c.views));
  const maxPage = Math.max(1, ...(summary?.pages ?? []).map((p) => p.views));
  const maxItem = Math.max(1, ...(summary?.items ?? []).map((i) => i.clicks));
  const showLabel = (i: number) => days <= 14 || i % Math.ceil(days / 10) === 0 || i === days - 1;

  return (
    <>
      <h1 className="admin-title">DASHBOARD</h1>
      <p className="admin-muted">Ringkasan kunjungan dan klik di website. Data negara berasal dari lokasi pengunjung (kode negara saja, tanpa IP).</p>

      <div className="period">
        {PERIODS.map((p) => (
          <Link key={p} href={`/admin?days=${p}`} className={p === days ? "on" : ""}>{p} HARI</Link>
        ))}
      </div>

      {summaryError ? (
        <div className="warn">
          <strong>Analitik belum aktif.</strong> Jalankan isi file <code>supabase/analytics.sql</code> di SQL Editor Supabase, lalu muat ulang halaman ini.
          <br /><small>Detail: {summaryError.message}</small>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat"><span>KUNJUNGAN ({days} HARI)</span><strong>{summary?.views ?? 0}</strong></div>
            <div className="stat"><span>KLIK TIKET / BELI ({days} HARI)</span><strong>{summary?.clicks ?? 0}</strong></div>
            <div className="stat"><span>NEGARA BERBEDA</span><strong>{summary?.countries.length ?? 0}</strong></div>
            {counts.map((c) => (
              <div className="stat" key={c.key}><span>{c.label.toUpperCase()} TAYANG</span><strong>{c.live}<small style={{ fontSize: 14 }}> / {c.count}</small></strong></div>
            ))}
          </div>

          <section className="panel">
            <h2>KUNJUNGAN HARIAN<small>Zona waktu WIB</small></h2>
            <div className="chart">
              {daily.map((d, i) => (
                <div className="chart-col" key={d.day} title={`${d.day}: ${d.views} kunjungan, ${d.clicks} klik`}>
                  {d.views > 0 && <b>{d.views}</b>}
                  <div className="chart-bar" style={{ height: `${(d.views / maxDaily) * 100}%` }} />
                  {d.clicks > 0 && <div className="chart-bar clicks" style={{ height: `${(d.clicks / maxDaily) * 100}%`, marginTop: 2 }} />}
                  <em>{showLabel(i) ? d.day.slice(8) + "/" + d.day.slice(5, 7) : ""}</em>
                </div>
              ))}
            </div>
            <div className="legend">
              <span><i style={{ background: "var(--accent)" }} />KUNJUNGAN</span>
              <span><i style={{ background: "var(--ink)" }} />KLIK</span>
            </div>
          </section>

          <div className="two-col">
            <section className="panel">
              <h2>NEGARA PENGUNJUNG<small>Berdasarkan kode negara</small></h2>
              {!summary?.countries.length ? (
                <p className="empty-note">Belum ada data.</p>
              ) : (
                <div className="rank">
                  {summary.countries.map((c) => (
                    <div className="rank-row" key={c.country}>
                      <span className="name">{flag(c.country)} {countryName(c.country)}</span>
                      <div className="track"><div className="fill" style={{ width: `${(c.views / maxCountry) * 100}%` }} /></div>
                      <strong>{c.views}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="panel">
              <h2>HALAMAN TERPOPULER<small>Jumlah kunjungan</small></h2>
              {!summary?.pages.length ? (
                <p className="empty-note">Belum ada data.</p>
              ) : (
                <div className="rank">
                  {summary.pages.map((p) => (
                    <div className="rank-row" key={p.path}>
                      <span className="name">{p.path === "/" ? "Beranda" : p.path}</span>
                      <div className="track"><div className="fill" style={{ width: `${(p.views / maxPage) * 100}%` }} /></div>
                      <strong>{p.views}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="panel">
            <h2>TOMBOL PALING DIKLIK<small>Link tiket dan pembelian merchandise</small></h2>
            {!summary?.items.length ? (
              <p className="empty-note">Belum ada klik.</p>
            ) : (
              <div className="rank">
                {summary.items.map((i) => (
                  <div className="rank-row" key={i.item}>
                    <span className="name">{titles.get(i.item) ?? i.item}</span>
                    <div className="track"><div className="fill" style={{ width: `${(i.clicks / maxItem) * 100}%` }} /></div>
                    <strong>{i.clicks}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <h2 className="admin-title" style={{ fontSize: 28, marginTop: 40 }}>KELOLA KONTEN</h2>
      <div className="admin-cards">
        {contentTypes.map((t) => (
          <Link key={t.key} href={`/admin/${t.key}`} className="admin-card">
            <span>{t.label}</span>
            <em>Kelola →</em>
          </Link>
        ))}
        <Link href="/admin/pesanan" className="admin-card">
          <span>Pesanan Merch</span>
          <em>Kelola →</em>
        </Link>
        <Link href="/admin/log" className="admin-card">
          <span>Log Aktivitas</span>
          <em>Lihat →</em>
        </Link>
        <Link href="/admin/site" className="admin-card">
          <span>Foto Beranda</span>
          <em>Kelola →</em>
        </Link>
      </div>
    </>
  );
}
