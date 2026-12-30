import { createClient } from "@/lib/supabase/server";
import MerchCart from "@/components/merch/MerchCart";
import { getAutoPromo } from "@/lib/commerce/actions";

export const dynamic = "force-dynamic";

// Keranjang dan pengaturan pesanan dibagikan ke semua halaman merch.
export default async function MerchLayout({ children }: { children: React.ReactNode }) {
  let whatsappNumber = "6289514540730";
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("value").eq("key", "whatsapp_number").maybeSingle();
    if (data?.value) whatsappNumber = data.value;
  } catch {
    // pakai nomor bawaan
  }
  const autoPromo = await getAutoPromo();

  return (
    <>
      {children}
      <MerchCart autoPromo={autoPromo} whatsappNumber={whatsappNumber} />
    </>
  );
}
