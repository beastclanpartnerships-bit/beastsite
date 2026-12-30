import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import { fmtDate } from "@/lib/content/format";
import { KIND_LABEL } from "@/lib/content/types";
import { youtubeId, instagramEmbed } from "@/lib/content/links";
import "../../content.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
type Row = {
  title: string;
  excerpt: string | null;
  body: string | null;
  cover_url: string | null;
  published_at: string | null;
  kind: "article" | "announcement" | "notice";
  author: string | null;
  tags: string | null;
  source_url: string | null;
};

async function load(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select("title, excerpt, body, cover_url, published_at, kind, author, tags, source_url")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data as Row | null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await load(slug);
  if (!a) return { title: "Tidak ditemukan" };
  const description = (a.excerpt || a.body || "").slice(0, 155) || `${a.title} — BEASTCLAN`;
  return {
    title: a.title,
    description,
    openGraph: { title: a.title, description, type: "article", images: a.cover_url ? [{ url: a.cover_url }] : undefined }
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await load(slug);
  if (!a) notFound();

  const body = a.body ?? "";
  const minutes = Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));
  const tags = (a.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const yt = a.source_url ? youtubeId(a.source_url) : null;
  const ig = a.source_url ? instagramEmbed(a.source_url) : null;

  return (
    <div className="pub-page">
      <PageViewTracker />
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/news">← SEMUA BERITA</Link></span></nav>
      <article className="pub-article">
        <p className="pub-meta">
          {KIND_LABEL[a.kind]}
          {a.published_at ? ` — ${fmtDate(a.published_at)}` : ""}
          {` · ${minutes} MENIT BACA`}
        </p>
        <h1 className="pub-title">{a.title}</h1>
        {a.author && <p className="art-author">Oleh <strong>{a.author}</strong></p>}
        {tags.length > 0 && (
          <ul className="art-tags" aria-label="Tag">{tags.map((t) => <li key={t}>#{t}</li>)}</ul>
        )}

        {yt && (
          <div className="art-embed art-embed-yt">
            <iframe src={`https://www.youtube.com/embed/${yt}`} title={a.title} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        )}
        {!yt && ig && (
          <div className="art-embed art-embed-ig">
            <iframe src={ig} title={a.title} loading="lazy" allow="encrypted-media; picture-in-picture" />
          </div>
        )}
        {!yt && !ig && a.cover_url && <div className="pub-cover" style={{ backgroundImage: `url('${a.cover_url}')` }} />}

        {a.excerpt && <p className="pub-lead">{a.excerpt}</p>}
        {body && <div className="pub-body">{body}</div>}

        {a.source_url && (
          <p className="art-source">
            <a className="pub-btn pub-btn-alt" href={a.source_url} target="_blank" rel="noreferrer">BUKA SUMBER ↗</a>
          </p>
        )}

        <div className="pub-article-foot"><Link href="/news" className="text-link">← SEMUA BERITA</Link></div>
      </article>
    </div>
  );
}
