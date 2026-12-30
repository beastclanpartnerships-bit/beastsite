import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { updateOrderStatus } from "@/lib/admin/orderActions";
import { rupiah } from "@/lib/commerce/money";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  baru: "Baru",
  diproses: "Diproses",
  dibayar: "Sudah dibayar",
  dikirim: "Dikirim",
  selesai: "Selesai",
  batal: "Batal"
};

type Order = {
  id: string;
  order_code: string | null;
  created_at: string;
  status: string;
  customer_name: string;
  phone: string;
  method: string;
  address: string | null;
  notes: string | null;
  items: { name: string; size: string; qty: number; price: number }[];
  subtotal: number;
  discount_label: string | null;
  discount_amount: number;
  total: number;
  admin_note: string | null;
};

function fmtWib(iso: string) {
  return new Date(new Date(iso).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ") + " WIB";
}

export default async function PesananPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const search = (q ?? "").trim();
  const supabase = await createClient();
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (status && STATUS_LABEL[status]) query = query.eq("status", status);
  if (search) {
    const safe = search.replace(/[%_,()]/g, "");
    if (safe) {
      query = query.or(`order_code.ilike.%${safe}%,customer_name.ilike.%${safe}%,phone.ilike.%${safe}%`);
    }
  }
  const { data } = await query;
  const orders = (data as Order[] | null) ?? [];

  // Ringkasan omzet: pesanan yang sudah dibayar, dikirim, atau selesai.
  const { data: money } = await supabase.from("orders").select("status, total");
  const rows = (money ?? []) as { status: string; total: number }[];
  const newCount = rows.filter((r) => r.status === "baru").length;
  const revenue = rows.filter((r) => ["dibayar", "dikirim", "selesai"].includes(r.status)).reduce((s, r) => s + r.total, 0);

  return (
    <>
      <Link href="/admin" className="admin-back">← KEMBALI KE DASHBOARD</Link>
      <h1 className="admin-title">PESANAN MERCH</h1>
      <p className="admin-muted">Pesanan tercatat saat pembeli menekan kirim ke WhatsApp. Saat status diubah menjadi <strong>Selesai</strong>, stok ukuran yang dipesan berkurang otomatis. Mengubah kembali dari Selesai akan mengembalikan stok.</p>

      <div className="stat-grid">
        <div className="stat"><span>PESANAN BARU</span><strong>{newCount}</strong></div>
        <div className="stat"><span>TOTAL PESANAN</span><strong>{rows.length}</strong></div>
        <div className="stat"><span>OMZET (DIBAYAR / DIKIRIM / SELESAI)</span><strong style={{ fontSize: 26 }}>{rupiah(revenue)}</strong></div>
      </div>

      <div className="period">
        <Link href="/admin/pesanan" className={!status ? "on" : ""}>SEMUA</Link>
        {Object.entries(STATUS_LABEL).map(([k, v]) => (
          <Link key={k} href={`/admin/pesanan?status=${k}`} className={status === k ? "on" : ""}>{v.toUpperCase()}</Link>
        ))}
      </div>

      <form action="/admin/pesanan" method="get" className="order-search">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={search} placeholder="Cari kode transaksi, nama, atau no. WA..." maxLength={60} />
        <button type="submit" className="admin-btn">CARI</button>
        {search && <Link href={status ? `/admin/pesanan?status=${status}` : "/admin/pesanan"} className="admin-btn admin-btn-ghost-dark">RESET</Link>}
      </form>

      {!orders.length ? (
        <p className="admin-muted" style={{ marginTop: 24 }}>Belum ada pesanan.</p>
      ) : (
        <div className="order-list">
          {orders.map((o) => {
            const waNumber = o.phone;
            const code = o.order_code ?? o.id.slice(0, 8).toUpperCase();
            return (
              <article key={o.id} className={`order-card is-${o.status}`}>
                <header className="order-head">
                  <div>
                    <span className="order-code">{code}</span>{" "}
                    <strong>{o.customer_name}</strong>
                    <span className="admin-muted"> · {fmtWib(o.created_at)}</span>
                  </div>
                  <span className={`badge badge-${o.status}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
                </header>

                <ul className="order-items">
                  {o.items.map((i, idx) => (
                    <li key={idx}>{i.qty}× {i.name} <em>({i.size})</em> <span>{rupiah(i.price * i.qty)}</span></li>
                  ))}
                </ul>

                <dl className="order-sum">
                  <div><dt>Metode</dt><dd>{o.method}</dd></div>
                  {o.address && <div><dt>Alamat</dt><dd>{o.address}</dd></div>}
                  {o.notes && <div><dt>Catatan</dt><dd>{o.notes}</dd></div>}
                  {o.discount_label && <div><dt>Diskon</dt><dd>{o.discount_label} (-{rupiah(o.discount_amount)})</dd></div>}
                  <div className="is-total"><dt>Total sementara</dt><dd>{rupiah(o.total)}</dd></div>
                </dl>

                <div className="order-actions">
                  <a className="pub-btn pub-btn-alt" href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">HUBUNGI PEMBELI ↗</a>
                  <form action={updateOrderStatus.bind(null, o.id)} className="order-status">
                    <select name="status" defaultValue={o.status} aria-label="Status pesanan">
                      {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <input name="admin_note" defaultValue={o.admin_note ?? ""} placeholder="Catatan admin (opsional)" maxLength={300} />
                    <button type="submit" className="admin-btn">SIMPAN</button>
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
