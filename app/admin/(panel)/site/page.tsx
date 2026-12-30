import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SiteImageForm from "@/components/admin/SiteImageForm";
import WhatsappForm from "@/components/admin/WhatsappForm";

export const dynamic = "force-dynamic";

export default async function SitePage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value").in("key", ["hero_image", "manifesto_image"]);
  const { data: wa } = await supabase.from("site_settings").select("value").eq("key", "whatsapp_number").maybeSingle();
  const map = new Map((data ?? []).map((r) => [r.key as string, r.value as string]));

  return (
    <>
      <Link href="/admin" className="admin-back">← KEMBALI KE DASHBOARD</Link>
      <h1 className="admin-title">FOTO BERANDA</h1>
      <p className="admin-muted">Ganti foto hero dan manifesto kapan saja. Perubahan langsung tampil di beranda setelah disimpan.</p>
      <SiteImageForm current={{ hero_image: map.get("hero_image") ?? null, manifesto_image: map.get("manifesto_image") ?? null }} />

      <h2 className="admin-title" style={{ fontSize: 26, marginTop: 48 }}>NOMOR WHATSAPP PESANAN</h2>
      <p className="admin-muted">Pesanan merch dikirim ke nomor ini. Gunakan format 62 tanpa tanda plus.</p>
      <WhatsappForm initial={wa?.value ?? "6289514540730"} />
    </>
  );
}
