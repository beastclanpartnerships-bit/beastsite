import { createClient } from "@/lib/supabase/server";
import HomeView from "@/components/home/HomeView";
import type { ArticleItem, EventItem, InstagramPost, MerchItem } from "@/lib/content/types";

// Konten beranda diambil dari Supabase (yang ditayangkan lewat panel admin).
export const dynamic = "force-dynamic";

export default async function Home() {
  let events: EventItem[] = [];
  let articles: ArticleItem[] = [];
  let merch: MerchItem[] = [];
  let instagramPosts: InstagramPost[] = [];
  let heroImage: string | null = null;
  let manifestoImage: string | null = null;

  try {
    const supabase = await createClient();
    const [e, a, m, ig, settings] = await Promise.all([
      supabase.from("events").select("id, title, event_date, location, description, image_url, ticket_url")
        .eq("published", true).order("event_date", { ascending: false }).limit(3),
      supabase.from("articles").select("id, title, slug, kind, excerpt, cover_url, published_at")
        .eq("published", true).order("published_at", { ascending: false }).limit(3),
      supabase.from("merch").select("id, name, price_idr, description, image_url, buy_url, stock")
        .eq("published", true).order("created_at", { ascending: false }).limit(4),
      supabase.from("instagram_posts").select("id, post_url, caption")
        .eq("published", true).order("sort_order", { ascending: true }).limit(3),
      supabase.from("site_settings").select("key, value").in("key", ["hero_image", "manifesto_image"])
    ]);
    events = (e.data as EventItem[]) ?? [];
    articles = (a.data as ArticleItem[]) ?? [];
    merch = (m.data as MerchItem[]) ?? [];
    instagramPosts = (ig.data as InstagramPost[]) ?? [];
    const map = new Map((settings.data ?? []).map((r) => [r.key as string, r.value as string | null]));
    heroImage = map.get("hero_image") ?? null;
    manifestoImage = map.get("manifesto_image") ?? null;
  } catch {
    // Supabase belum dikonfigurasi: beranda tetap tampil dengan konten bawaan.
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BEASTCLAN",
    url: "https://beastclan.id",
    logo: "https://beastclan.id/favicon.svg",
    description: "Independent creative collective hip-hop dari Probolinggo, Jawa Timur.",
    address: { "@type": "PostalAddress", addressLocality: "Probolinggo", addressRegion: "Jawa Timur", addressCountry: "ID" },
    email: "hello@beastclan.id",
    sameAs: ["https://www.instagram.com/", "https://www.youtube.com/", "https://open.spotify.com/"]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HomeView
        events={events}
        articles={articles}
        merch={merch}
        instagramPosts={instagramPosts}
        heroImage={heroImage}
        manifestoImage={manifestoImage}
      />
    </>
  );
}
