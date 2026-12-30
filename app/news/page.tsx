import Link from "next/link";
import { KIND_LABEL } from "@/lib/content/types";
import { createClient } from "@/lib/supabase/server";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import "../content.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Berita & Pengumuman — BEASTCLAN®" };

export default async function NewsPage() {
  let items: { id: string; title: string; slug: string; kind: string; excerpt: string | null; cover_url: string | null; published_at: string | null }[] = [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("articles")
      .select("id, title, slug, kind, excerpt, cover_url, published_at")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) console.error("[news] query error:", error.message);
    items = data ?? [];
  } catch (e) {
    console.error("[news] load error:", e);
  }

  return (
    <div className="pub-page">
      <PageViewTracker />
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/">← KEMBALI</Link></span></nav>
      <div className="pub-wrap">
        <h1>NEWS &amp;<br /><span>ANNOUNCEMENTS.</span></h1>
        {!items?.length ? (
          <p className="pub-empty">BELUM ADA BERITA.</p>
        ) : (
          <div className="pub-grid">
            {items.map((a) => (
              <article key={a.id} className="pub-card">
                <div className="pub-card-img" style={{ backgroundImage: a.cover_url ? `url('${a.cover_url}')` : undefined }} />
                <div className="pub-card-body">
                  <small>{KIND_LABEL[a.kind as keyof typeof KIND_LABEL]}{a.published_at ? ` — ${new Date(a.published_at).toLocaleDateString("id-ID")}` : ""}</small>
                  <h2><Link className="card-stretch" href={`/news/${a.slug}`}>{a.title}</Link></h2>
                  {a.excerpt && <p>{a.excerpt}</p>}
                  <Link className="pub-btn" href={`/news/${a.slug}`}>BACA →</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
