"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/admin/guard";

// Mencatat kunjungan ("view") atau klik ("click"). Gagal diam-diam agar tidak mengganggu halaman.
export async function trackEvent(kind: "view" | "click", path: string, item: string | null) {
  if (kind !== "view" && kind !== "click") return;
  try {
    const ip = await clientIp();
    if (!(await rateLimit(`track:${ip}`, 300, 600))) return;
    const h = await headers();
    // Vercel dan Cloudflare menambahkan kode negara otomatis. Di localhost tidak tersedia.
    const country = (h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || "XX").toUpperCase().slice(0, 2);
    const supabase = await createClient();
    await supabase.from("analytics_events").insert({
      kind,
      path: path.slice(0, 200),
      item: item ? item.slice(0, 120) : null,
      country
    });
  } catch {
    // Abaikan: analitik tidak boleh membuat halaman error.
  }
}
