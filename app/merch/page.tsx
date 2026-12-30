import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import { rupiah } from "@/lib/commerce/money";
import "../content.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Merchandise",
  description: "Merchandise resmi BEASTCLAN. Pilih ukuran, pakai kode redeem, lalu pesan langsung via WhatsApp."
};

type Row = {
  id: string;
  name: string;
  price_idr: number;
  description: string | null;
  image_url: string | null;
  merch_variants: { size: string; stock: number }[];
};

export default async function MerchPage() {
  await connection();
  let items: Row[] = [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("merch")
      .select("id, name, price_idr, description, image_url, merch_variants(size, stock)")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (error) console.error("[merch] query error:", error.message);
    items = (data as Row[] | null) ?? [];
  } catch (e) {
    console.error("[merch] load error:", e);
  }

  return (
    <div className="pub-page">
      <PageViewTracker />
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/">← KEMBALI</Link></span></nav>
      <div className="pub-wrap">
        <h1>MERCH<br /><span>DROP.</span></h1>
        <p className="pub-intro">Pilih produk, tentukan ukuran dan jumlah, lalu selesaikan pesanan lewat WhatsApp.</p>
        {!items.length ? (
          <p className="pub-empty">BELUM ADA PRODUK.</p>
        ) : (
          <div className="pub-grid">
            {items.map((m) => {
              const variants = m.merch_variants ?? [];
              const totalStock = variants.reduce((s, v) => s + v.stock, 0);
              const soldOut = variants.length > 0 && totalStock === 0;
              const label = soldOut ? "HABIS" : variants.length === 0 ? "SEGERA" : totalStock <= 5 ? "STOK TERBATAS" : "READY";
              return (
                <article key={m.id} className="pub-card">
                  <Link href={`/merch/${m.id}`} className="pub-card-link" aria-label={`Lihat ${m.name}`}>
                    <div className="pub-card-img" style={{ backgroundImage: m.image_url ? `url('${m.image_url}')` : undefined }} />
                  </Link>
                  <div className="pub-card-body">
                    <small>{label}</small>
                    <h2><Link className="card-stretch" href={`/merch/${m.id}`}>{m.name}</Link></h2>
                    <span className="pub-price">{rupiah(m.price_idr)}</span>
                    {variants.length > 0 && (
                      <p className="sizes-line">Ukuran: {variants.map((v) => (v.stock === 0 ? `${v.size} (habis)` : v.size)).join(" · ")}</p>
                    )}
                    <Link className="pub-btn" href={`/merch/${m.id}`}>LIHAT & PESAN →</Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
