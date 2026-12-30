import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VariantEditor from "@/components/admin/VariantEditor";
import WaitlistPanel from "@/components/admin/WaitlistPanel";

export const dynamic = "force-dynamic";

export default async function StokPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: merch } = await supabase.from("merch").select("id, name").eq("id", id).maybeSingle();
  const { data: waitlist } = await supabase
    .from("restock_waitlist").select("id, size, customer_name, phone, created_at")
    .eq("merch_id", id).is("notified_at", null).order("created_at", { ascending: true });
  if (!merch) notFound();
  const { data: variants } = await supabase
    .from("merch_variants").select("size, stock, sort_order").eq("merch_id", id).order("sort_order", { ascending: true });

  return (
    <>
      <Link href="/admin/merch" className="admin-back">← KEMBALI KE MERCH</Link>
      <h1 className="admin-title">STOK: {merch.name}</h1>
      <p className="admin-muted">Stok diatur manual. Pembeli tidak mengurangi stok otomatis, jadi sesuaikan di sini setiap ada pesanan yang dikonfirmasi atau barang yang masuk.</p>
      <VariantEditor merchId={id} initial={(variants ?? []).map((v) => ({ size: v.size, stock: v.stock }))} />

      <h2 className="admin-title" style={{ fontSize: 26, marginTop: 48 }}>DAFTAR TUNGGU</h2>
      <p className="admin-muted">Pembeli yang minta dikabari saat ukurannya kembali tersedia. Setelah stok diisi, klik KIRIM WA lalu tandai SUDAH DIKABARI.</p>
      <WaitlistPanel
        entries={waitlist ?? []}
        merchId={id}
        productName={merch.name}
        stockBySize={Object.fromEntries((variants ?? []).map((v) => [v.size, v.stock]))}
      />
    </>
  );
}
