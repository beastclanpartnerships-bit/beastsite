import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { rupiah } from "@/lib/commerce/money";
import ReportExportButtons, { type MonthlyCsvRow, type OrderCsvRow } from "@/components/admin/ReportExportButtons";

export const dynamic = "force-dynamic";

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const VALID_STATUSES = new Set(["dibayar", "dikirim", "selesai"]);

const STATUS_LABEL: Record<string, string> = {
  baru: "Baru",
  diproses: "Diproses",
  dibayar: "Sudah dibayar",
  dikirim: "Dikirim",
  selesai: "Selesai",
  batal: "Batal"
};

type OrderRow = {
  id: string;
  order_code: string | null;
  created_at: string;
  status: string;
  customer_name: string;
  phone: string;
  method: string;
  items: { name: string; size: string; qty: number; price: number }[];
  subtotal: number;
  discount_label: string | null;
  discount_amount: number;
  total: number;
};

function toWib(iso: string) {
  return new Date(new Date(iso).getTime() + 7 * 3600 * 1000);
}

function fmtWib(iso: string) {
  return toWib(iso).toISOString().slice(0, 16).replace("T", " ") + " WIB";
}

export default async function LaporanPage({
  searchParams
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const { year: yearParam, month: monthParam } = await searchParams;
  const nowWib = new Date(Date.now() + 7 * 3600 * 1000);
  const currentYear = nowWib.getUTCFullYear();
  const currentMonth = nowWib.getUTCMonth() + 1;

  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_code, created_at, status, customer_name, phone, method, items, subtotal, discount_label, discount_amount, total")
    .order("created_at", { ascending: false });
  const allOrders = (data as OrderRow[] | null) ?? [];

  const yearSet = new Set<number>([currentYear]);
  for (const o of allOrders) {
    yearSet.add(toWib(o.created_at).getUTCFullYear());
  }
  const years = Array.from(yearSet).sort((a, b) => b - a);

  const parsedYear = Number(yearParam);
  const selectedYear = yearSet.has(parsedYear) ? parsedYear : currentYear;

  const parsedMonth = Number(monthParam);
  const selectedMonth = Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12 ? parsedMonth : currentMonth;

  const yearOrders = allOrders.filter((o) => toWib(o.created_at).getUTCFullYear() === selectedYear);

  // Hitung rekap 12 bulan untuk tahun terpilih
  const monthlyStats: MonthlyCsvRow[] = MONTH_NAMES.map((monthName, idx) => {
    const m = idx + 1;
    const inMonth = yearOrders.filter((o) => toWib(o.created_at).getUTCMonth() + 1 === m);
    const valid = inMonth.filter((o) => VALID_STATUSES.has(o.status));
    const cancelled = inMonth.filter((o) => o.status === "batal");

    return {
      monthName,
      validCount: valid.length,
      itemsSold: valid.reduce((s, o) => s + (o.items ?? []).reduce((q, it) => q + (Number(it.qty) || 0), 0), 0),
      grossRevenue: valid.reduce((s, o) => s + (Number(o.subtotal) || 0), 0),
      discountTotal: valid.reduce((s, o) => s + (Number(o.discount_amount) || 0), 0),
      netRevenue: valid.reduce((s, o) => s + (Number(o.total) || 0), 0),
      codCount: valid.filter((o) => o.method === "COD").length,
      expeditionCount: valid.filter((o) => o.method === "Kirim Ekspedisi").length,
      cancelledCount: cancelled.length
    };
  });

  const annualTotals = monthlyStats.reduce(
    (acc, r) => ({
      validCount: acc.validCount + r.validCount,
      itemsSold: acc.itemsSold + r.itemsSold,
      grossRevenue: acc.grossRevenue + r.grossRevenue,
      discountTotal: acc.discountTotal + r.discountTotal,
      netRevenue: acc.netRevenue + r.netRevenue,
      codCount: acc.codCount + r.codCount,
      expeditionCount: acc.expeditionCount + r.expeditionCount,
      cancelledCount: acc.cancelledCount + r.cancelledCount
    }),
    { validCount: 0, itemsSold: 0, grossRevenue: 0, discountTotal: 0, netRevenue: 0, codCount: 0, expeditionCount: 0, cancelledCount: 0 }
  );

  const pendingYearCount = yearOrders.filter((o) => o.status === "baru" || o.status === "diproses").length;
  const maxMonthRevenue = Math.max(1, ...monthlyStats.map((m) => m.netRevenue));
  const avgOrderValue = annualTotals.validCount > 0 ? Math.round(annualTotals.netRevenue / annualTotals.validCount) : 0;

  // Rincian pembukuan bulan terpilih
  const monthOrders = yearOrders.filter((o) => toWib(o.created_at).getUTCMonth() + 1 === selectedMonth);
  const monthStat = monthlyStats[selectedMonth - 1];
  const monthValid = monthOrders.filter((o) => VALID_STATUSES.has(o.status));

  // Rekap produk terlaris pada bulan terpilih (dari transaksi valid)
  const productMap = new Map<string, { name: string; size: string; qty: number; revenue: number }>();
  for (const o of monthValid) {
    for (const it of o.items ?? []) {
      const key = `${it.name}__${it.size}`;
      const existing = productMap.get(key) ?? { name: it.name, size: it.size, qty: 0, revenue: 0 };
      existing.qty += Number(it.qty) || 0;
      existing.revenue += (Number(it.qty) || 0) * (Number(it.price) || 0);
      productMap.set(key, existing);
    }
  }
  const topProducts = Array.from(productMap.values()).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);

  const monthlyCsvRows: OrderCsvRow[] = monthOrders.map((o) => ({
    orderCode: o.order_code ?? o.id.slice(0, 8).toUpperCase(),
    dateWib: fmtWib(o.created_at),
    customerName: o.customer_name,
    phone: o.phone,
    method: o.method,
    status: STATUS_LABEL[o.status] ?? o.status,
    itemsSummary: (o.items ?? []).map((i) => `${i.qty}x ${i.name} (${i.size})`).join("; "),
    qtyTotal: (o.items ?? []).reduce((s, i) => s + (Number(i.qty) || 0), 0),
    subtotal: o.subtotal,
    discountLabel: o.discount_label ?? "-",
    discountAmount: o.discount_amount,
    total: o.total
  }));

  return (
    <>
      <Link href="/admin" className="admin-back no-print">← KEMBALI KE DASHBOARD</Link>
      <div className="admin-head">
        <div>
          <h1 className="admin-title">LAPORAN &amp; PEMBUKUAN</h1>
          <p className="admin-muted">
            Pembukuan otomatis per bulan dan rekap tahunan (zona waktu WIB). Omzet dihitung dari pesanan berstatus{" "}
            <strong>Sudah dibayar</strong>, <strong>Dikirim</strong>, dan <strong>Selesai</strong>.
          </p>
        </div>
        <ReportExportButtons
          year={selectedYear}
          month={selectedMonth}
          monthLabel={MONTH_NAMES[selectedMonth - 1]}
          annualRows={monthlyStats}
          monthlyOrders={monthlyCsvRows}
        />
      </div>

      {/* Filter Tahun */}
      <div className="period no-print" aria-label="Pilih tahun">
        {years.map((y) => (
          <Link key={y} href={`/admin/laporan?year=${y}&month=${selectedMonth}`} className={y === selectedYear ? "on" : ""}>
            TAHUN {y}
          </Link>
        ))}
      </div>

      {/* KPI Rekap Tahunan */}
      <div className="stat-grid">
        <div className="stat">
          <span>OMZET BERSIH ({selectedYear})</span>
          <strong style={{ fontSize: 26 }}>{rupiah(annualTotals.netRevenue)}</strong>
        </div>
        <div className="stat">
          <span>OMZET KOTOR ({selectedYear})</span>
          <strong style={{ fontSize: 26 }}>{rupiah(annualTotals.grossRevenue)}</strong>
        </div>
        <div className="stat">
          <span>TOTAL DISKON ({selectedYear})</span>
          <strong style={{ fontSize: 26 }}>{rupiah(annualTotals.discountTotal)}</strong>
        </div>
        <div className="stat">
          <span>TRANSAKSI VALID / ITEM</span>
          <strong style={{ fontSize: 28 }}>
            {annualTotals.validCount} <small style={{ fontSize: 13 }}>/ {annualTotals.itemsSold} pcs</small>
          </strong>
        </div>
        <div className="stat">
          <span>RATA-RATA / TRANSAKSI</span>
          <strong style={{ fontSize: 24 }}>{rupiah(avgOrderValue)}</strong>
        </div>
        <div className="stat">
          <span>PENDING / BATAL ({selectedYear})</span>
          <strong style={{ fontSize: 28 }}>
            {pendingYearCount} <small style={{ fontSize: 13 }}>/ {annualTotals.cancelledCount} batal</small>
          </strong>
        </div>
      </div>

      {/* Grafik Omzet Bulanan */}
      <section className="panel">
        <h2>GRAFIK OMZET TAHUN {selectedYear}<small>Pendapatan bersih per bulan (WIB)</small></h2>
        <div className="chart">
          {monthlyStats.map((m, idx) => (
            <div className="chart-col" key={m.monthName} title={`${m.monthName}: ${rupiah(m.netRevenue)} (${m.validCount} transaksi)`}>
              {m.netRevenue > 0 && <b>{Math.round(m.netRevenue / 1000)}k</b>}
              <div
                className={`chart-bar${idx + 1 === selectedMonth ? "" : " clicks"}`}
                style={{ height: `${m.netRevenue > 0 ? Math.max(4, (m.netRevenue / maxMonthRevenue) * 100) : 0}%` }}
              />
              <em>{m.monthName.slice(0, 3).toUpperCase()}</em>
            </div>
          ))}
        </div>
        <div className="legend">
          <span><i style={{ background: "var(--accent)" }} />BULAN DIPILIH ({MONTH_NAMES[selectedMonth - 1].toUpperCase()})</span>
          <span><i style={{ background: "var(--night)" }} />BULAN LAIN</span>
        </div>
      </section>

      {/* Tabel Rekap Tahunan 12 Bulan */}
      <section className="panel">
        <h2>REKAP TAHUNAN {selectedYear} (JANUARI – DESEMBER)<small>Klik nama bulan untuk membuka pembukuan detail bulan tersebut</small></h2>
        <div className="admin-table-wrap" style={{ marginTop: 12 }}>
          <table className="admin-table report-table">
            <thead>
              <tr>
                <th>BULAN</th>
                <th>TRANSAKSI</th>
                <th>ITEM</th>
                <th>OMZET KOTOR</th>
                <th>DISKON</th>
                <th>OMZET BERSIH</th>
                <th>COD / EKSPEDISI</th>
                <th>BATAL</th>
              </tr>
            </thead>
            <tbody>
              {monthlyStats.map((m, idx) => {
                const mNum = idx + 1;
                const active = mNum === selectedMonth;
                return (
                  <tr key={m.monthName} className={active ? "is-selected-month" : ""}>
                    <td>
                      <Link href={`/admin/laporan?year=${selectedYear}&month=${mNum}`}>
                        {m.monthName} {active ? "●" : ""}
                      </Link>
                    </td>
                    <td>{m.validCount}</td>
                    <td>{m.itemsSold} pcs</td>
                    <td>{rupiah(m.grossRevenue)}</td>
                    <td>{rupiah(m.discountTotal)}</td>
                    <td><strong>{rupiah(m.netRevenue)}</strong></td>
                    <td>{m.codCount} / {m.expeditionCount}</td>
                    <td>{m.cancelledCount}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th>TOTAL {selectedYear}</th>
                <th>{annualTotals.validCount}</th>
                <th>{annualTotals.itemsSold} pcs</th>
                <th>{rupiah(annualTotals.grossRevenue)}</th>
                <th>{rupiah(annualTotals.discountTotal)}</th>
                <th>{rupiah(annualTotals.netRevenue)}</th>
                <th>{annualTotals.codCount} / {annualTotals.expeditionCount}</th>
                <th>{annualTotals.cancelledCount}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Filter Bulan untuk Pembukuan Detail */}
      <div className="period no-print" aria-label="Pilih bulan">
        {MONTH_NAMES.map((name, idx) => {
          const m = idx + 1;
          return (
            <Link key={name} href={`/admin/laporan?year=${selectedYear}&month=${m}`} className={m === selectedMonth ? "on" : ""}>
              {name.slice(0, 3).toUpperCase()}
            </Link>
          );
        })}
      </div>

      {/* Ringkasan & Produk Terlaris Bulan Terpilih */}
      <section className="panel">
        <h2>
          PEMBUKUAN BULAN {MONTH_NAMES[selectedMonth - 1].toUpperCase()} {selectedYear}
          <small>
            {monthStat.validCount} transaksi valid · {monthStat.itemsSold} pcs terjual · Omzet bersih {rupiah(monthStat.netRevenue)}
          </small>
        </h2>

        {topProducts.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3 className="report-sub">REKAP PENJUALAN PER PRODUK</h3>
            <div className="admin-table-wrap" style={{ marginTop: 8 }}>
              <table className="admin-table report-table">
                <thead>
                  <tr>
                    <th>PRODUK</th>
                    <th>UKURAN</th>
                    <th>TERJUAL</th>
                    <th>NILAI PENJUALAN</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p) => (
                    <tr key={`${p.name}-${p.size}`}>
                      <td><strong>{p.name}</strong></td>
                      <td>{p.size}</td>
                      <td>{p.qty} pcs</td>
                      <td>{rupiah(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <h3 className="report-sub">JURNAL TRANSAKSI ({monthOrders.length} PESANAN)</h3>
        {!monthOrders.length ? (
          <p className="empty-note">Belum ada pesanan pada bulan {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.</p>
        ) : (
          <div className="admin-table-wrap" style={{ marginTop: 8 }}>
            <table className="admin-table report-table">
              <thead>
                <tr>
                  <th>KODE</th>
                  <th>TANGGAL (WIB)</th>
                  <th>PEMBELI</th>
                  <th>ITEM</th>
                  <th>METODE</th>
                  <th>STATUS</th>
                  <th>SUBTOTAL</th>
                  <th>DISKON</th>
                  <th>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {monthOrders.map((o) => {
                  const code = o.order_code ?? o.id.slice(0, 8).toUpperCase();
                  return (
                    <tr key={o.id}>
                      <td><code>{code}</code></td>
                      <td>{fmtWib(o.created_at)}</td>
                      <td>{o.customer_name}</td>
                      <td>{(o.items ?? []).map((i) => `${i.qty}× ${i.name} (${i.size})`).join(", ")}</td>
                      <td>{o.method}</td>
                      <td>
                        <span className={`badge badge-${o.status}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
                      </td>
                      <td>{rupiah(o.subtotal)}</td>
                      <td>{o.discount_amount > 0 ? `-${rupiah(o.discount_amount)}` : "-"}</td>
                      <td><strong>{rupiah(o.total)}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

