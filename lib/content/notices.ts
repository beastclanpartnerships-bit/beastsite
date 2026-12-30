import { createClient } from "@/lib/supabase/server";
import { jakartaToday } from "@/lib/content/format";

export type Notice = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string | null;
  cover_url: string | null;
  popup_from: string | null;
  popup_until: string | null;
};

// Pemberitahuan yang masih berlaku: tanggal berakhirnya hari ini atau di masa depan.
// Yang sudah lewat tidak ditampilkan.
export async function getActiveNotices(): Promise<Notice[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("articles")
      .select("id, title, slug, excerpt, body, cover_url, popup_from, popup_until")
      .eq("kind", "notice")
      .eq("published", true)
      .order("popup_from", { ascending: false })
      .limit(20);
    const today = jakartaToday();
    return ((data as Notice[] | null) ?? []).filter((n) => {
      const end = n.popup_until ?? n.popup_from;
      return !!end && end >= today;
    });
  } catch {
    return [];
  }
}
