import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SITE = "https://beastclan.id";

// Peta situs otomatis: halaman utama plus setiap event, artikel, dan produk yang sudah tayang.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base: MetadataRoute.Sitemap = ["", "/events", "/news", "/merch", "/privacy"].map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7
  }));

  try {
    const supabase = await createClient();
    const [ev, ar, me] = await Promise.all([
      supabase.from("events").select("id, updated_at").eq("published", true),
      supabase.from("articles").select("slug, updated_at").eq("published", true),
      supabase.from("merch").select("id, updated_at").eq("published", true)
    ]);
    return [
      ...base,
      ...(ev.data ?? []).map((e) => ({ url: `${SITE}/events/${e.id}`, lastModified: e.updated_at, priority: 0.8 })),
      ...(ar.data ?? []).map((a) => ({ url: `${SITE}/news/${a.slug}`, lastModified: a.updated_at, priority: 0.8 })),
      ...(me.data ?? []).map((m) => ({ url: `${SITE}/merch/${m.id}`, lastModified: m.updated_at, priority: 0.7 }))
    ];
  } catch {
    return base;
  }
}
