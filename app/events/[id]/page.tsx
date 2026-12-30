import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import TrackedLink from "@/components/analytics/TrackedLink";
import PhotoGrid, { type Photo } from "@/components/gallery/PhotoGrid";
import { fmtDate, jakartaToday } from "@/lib/content/format";
import "../../content.css";
import "./event.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };
type Row = {
  id: string;
  title: string;
  event_date: string;
  location: string | null;
  description: string | null;
  image_url: string | null;
  ticket_url: string | null;
};

async function loadEvent(id: string) {
  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("id, title, event_date, location, description, image_url, ticket_url")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  if (!event) return { event: null, photos: [] as Photo[] };
  const { data: photos } = await supabase
    .from("event_photos")
    .select("id, image_url, caption")
    .eq("event_id", id)
    .order("sort_order", { ascending: true });
  return { event: event as Row, photos: (photos as Photo[] | null) ?? [] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { event } = await loadEvent(id);
  if (!event) return { title: "Event tidak ditemukan" };
  const description = event.description?.slice(0, 155) || `${event.title} — ${fmtDate(event.event_date)}${event.location ? ` di ${event.location}` : ""}.`;
  return {
    title: event.title,
    description,
    openGraph: { title: event.title, description, images: event.image_url ? [{ url: event.image_url }] : undefined }
  };
}

export default async function EventDetail({ params }: Props) {
  const { id } = await params;
  const { event, photos } = await loadEvent(id);
  if (!event) notFound();

  await connection();
  const today = jakartaToday();
  const isPast = event.event_date < today;
  const cover = event.image_url ?? photos[0]?.image_url ?? null;

  return (
    <div className="pub-page">
      <PageViewTracker />
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/events">← SEMUA EVENT</Link></span></nav>

      <header className="ev-hero">
        <div className="ev-cover" style={{ backgroundImage: cover ? `url('${cover}')` : undefined }} />
        <div className="ev-info">
          <p className="pub-meta">{fmtDate(event.event_date)}{event.location ? ` — ${event.location}` : ""}{isPast ? " — SELESAI" : ""}</p>
          <h1 className="ev-title">{event.title}</h1>
          {event.description && <p className="pub-desc ev-desc">{event.description}</p>}
          {!isPast && event.ticket_url && (
            <TrackedLink className="pub-btn" href={event.ticket_url} item={`event:${event.id}`} external>DAFTAR / TIKET ↗</TrackedLink>
          )}
        </div>
      </header>

      {photos.length > 0 && (
        <section className="ev-section">
          <h2 className="ev-sub">FOTO <span>KEGIATAN.</span></h2>
          <p className="ev-hint">Arahkan kursor ke foto untuk efek 3D. Klik untuk memperbesar.</p>
          <PhotoGrid photos={photos} />
        </section>
      )}

      {photos.length === 0 && (
        <p className="pub-empty ev-empty">Galeri foto untuk event ini belum tersedia.</p>
      )}
    </div>
  );
}
