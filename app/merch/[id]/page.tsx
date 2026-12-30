import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import VariantPicker from "@/components/merch/VariantPicker";
import { rupiah } from "@/lib/commerce/money";
import "../../content.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };
type Row = {
  id: string;
  name: string;
  price_idr: number;
  description: string | null;
  image_url: string | null;
  spec_table: string[][] | null;
  merch_variants: { size: string; stock: number; sort_order: number }[];
};

async function loadProduct(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("merch")
    .select("id, name, price_idr, description, image_url, spec_table, merch_variants(size, stock, sort_order)")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  return data as Row | null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await loadProduct(id);
  if (!p) return { title: "Produk tidak ditemukan" };
  const description = p.description?.slice(0, 155) || `${p.name} — merchandise resmi BEASTCLAN. Pesan via WhatsApp.`;
  return {
    title: p.name,
    description,
    openGraph: { title: p.name, description, images: p.image_url ? [{ url: p.image_url }] : undefined }
  };
}

async function loadOthers(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("merch")
    .select("id, name, price_idr, image_url, merch_variants(size, stock)")
    .eq("published", true)
    .neq("id", id)
    .order("created_at", { ascending: false })
    .limit(4);
  return (data ?? []) as { id: string; name: string; price_idr: number; image_url: string | null; merch_variants: { size: string; stock: number }[] }[];
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const p = await loadProduct(id);
  if (!p) notFound();
  const others = await loadOthers(id);

  const variants = [...(p.merch_variants ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="pub-page">
      <PageViewTracker />
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/merch">← SEMUA MERCH</Link></span></nav>
      <article className="product">
        <div className="product-media">
          <div className="product-img" style={{ backgroundImage: p.image_url ? `url('${p.image_url}')` : undefined }} />
        </div>
        <div className="product-info">
          <p className="pub-meta">MERCHANDISE BEASTCLAN</p>
          <h1 className="product-title">{p.name}</h1>
          <p className="product-price">{rupiah(p.price_idr)}</p>
          {p.description && <p className="pub-desc product-desc">{p.description}</p>}

          {p.spec_table && p.spec_table.length > 0 && (
            <>
              <h2 className="product-sub">UKURAN &amp; SPESIFIKASI</h2>
              <div className="pub-table-wrap">
                <table className="pub-table">
                  <thead><tr>{p.spec_table[0].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                  <tbody>
                    {p.spec_table.slice(1).map((row, r) => (
                      <tr key={r}>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {variants.length === 0 ? (
            <p className="pub-empty">Stok ukuran belum diatur. Hubungi admin untuk pemesanan.</p>
          ) : (
            <VariantPicker merchId={p.id} name={p.name} price={p.price_idr} image={p.image_url} variants={variants.map((v) => ({ size: v.size, stock: v.stock }))} />
          )}

        </div>
      </article>

      {others.length > 0 && (
        <section className="more-products">
          <h2 className="product-sub">PRODUK <span>LAINNYA.</span></h2>
          <div className="pub-grid">
            {others.map((o) => {
              const total = o.merch_variants.reduce((s, v) => s + v.stock, 0);
              const label = o.merch_variants.length === 0 ? "SEGERA" : total === 0 ? "HABIS" : total <= 5 ? "STOK TERBATAS" : "READY";
              return (
                <article key={o.id} className="pub-card">
                  <div className="pub-card-img" style={{ backgroundImage: o.image_url ? `url('${o.image_url}')` : undefined }} />
                  <div className="pub-card-body">
                    <small>{label}</small>
                    <h3 className="mini-title"><Link className="card-stretch" href={`/merch/${o.id}`}>{o.name}</Link></h3>
                    <span className="pub-price">{rupiah(o.price_idr)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
