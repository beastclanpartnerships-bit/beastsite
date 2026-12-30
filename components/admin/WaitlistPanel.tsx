import { markWaitlistNotified } from "@/lib/admin/orderActions";
import { normalizePhone } from "@/lib/commerce/normalize";
import { SITE_URL } from "@/lib/site";

type Entry = { id: string; size: string; customer_name: string; phone: string; created_at: string };

// Daftar tunggu per produk. Admin mengirim WhatsApp manual lewat tombol, lalu menandai sudah dikabari.
export default function WaitlistPanel({ entries, merchId, productName, stockBySize }: { entries: Entry[]; merchId: string; productName: string; stockBySize: Record<string, number> }) {
  if (!entries.length) {
    return <p className="admin-muted">Belum ada yang mendaftar daftar tunggu.</p>;
  }
  return (
    <div className="table-scroll">
      <table className="waitlist-table">
        <thead>
          <tr><th>Ukuran</th><th>Nama</th><th>No. WhatsApp</th><th>Stok sekarang</th><th>Daftar sejak</th><th /></tr>
        </thead>
        <tbody>
          {entries.map((e) => {
            const inStock = (stockBySize[e.size] ?? 0) > 0;
            const msg = `Halo ${e.customer_name}! Kabar baik dari BEASTCLAN: ukuran ${e.size} untuk ${productName} sudah tersedia kembali. Yuk pesan sebelum habis di ${SITE_URL}/merch/${merchId}`;
            const link = `https://wa.me/${normalizePhone(e.phone)}?text=${encodeURIComponent(msg)}`;
            return (
              <tr key={e.id}>
                <td><strong>{e.size}</strong></td>
                <td>{e.customer_name}</td>
                <td>{e.phone}</td>
                <td>{inStock ? <span className="stok-badge">TERSEDIA</span> : <span className="stok-badge is-out">HABIS</span>}</td>
                <td>{new Date(e.created_at).toLocaleDateString("id-ID")}</td>
                <td className="wl-actions">
                  <a className="pub-btn pub-btn-alt" href={link} target="_blank" rel="noreferrer">KIRIM WA ↗</a>
                  <form action={markWaitlistNotified.bind(null, e.id, merchId)}>
                    <button type="submit" className="admin-btn admin-btn-ghost-dark">SUDAH DIKABARI</button>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
