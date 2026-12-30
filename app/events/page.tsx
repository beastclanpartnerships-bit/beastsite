import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import TrackedLink from "@/components/analytics/TrackedLink";
import { fmtDate, jakartaToday } from "@/lib/content/format";
import type { EventItem } from "@/lib/content/types";
import "../content.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Events — BEASTCLAN®" };

const COLUMNS = "id, title, event_date, location, description, image_url, ticket_url";

function EventCard({ e, past = false }: { e: EventItem; past?: boolean }) {
  return (
    <article className={`pub-card${past ? " is-past" : ""}`}>
      <div className="pub-card-img" style={{ backgroundImage: e.image_url ? `url('${e.image_url}')` : undefined }} />
      <div className="pub-card-body">
        <small>{fmtDate(e.event_date)}{e.location ? ` — ${e.location}` : ""}{past ? " — SELESAI" : ""}</small>
        <h2><Link className="card-stretch" href={`/events/${e.id}`}>{e.title}</Link></h2>
        {e.description && <p className="pub-desc">{e.description}</p>}
        <div className="card-actions">
          <Link className="pub-btn" href={`/events/${e.id}`}>DETAIL &amp; GALERI →</Link>
          {!past && e.ticket_url && (
            <TrackedLink className="pub-btn pub-btn-alt" href={e.ticket_url} item={`event:${e.id}`} external>TIKET ↗</TrackedLink>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function EventsPage() {
  await connection(); // render saat request, supaya tanggal hari ini selalu akurat
  let upcomingItems: EventItem[] = [];
  let pastItems: EventItem[] = [];
  try {
    const supabase = await createClient();
    const today = jakartaToday();

    const [upcoming, past] = await Promise.all([
      supabase.from("events").select(COLUMNS).eq("published", true).gte("event_date", today).order("event_date", { ascending: true }),
      supabase.from("events").select(COLUMNS).eq("published", true).lt("event_date", today).order("event_date", { ascending: false })
    ]);
    upcomingItems = (upcoming.data as EventItem[] | null) ?? [];
    pastItems = (past.data as EventItem[] | null) ?? [];
  } catch (e) {
    console.error("[events] load error:", e);
  }

  return (
    <div className="pub-page">
      <PageViewTracker />
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/">← KEMBALI</Link></span></nav>
      <div className="pub-wrap">
        <h1>UPCOMING<br /><span>EVENTS.</span></h1>
        {!upcomingItems.length ? (
          <p className="pub-empty">BELUM ADA EVENT DALAM WAKTU DEKAT. PANTAU TERUS.</p>
        ) : (
          <div className="pub-grid">
            {upcomingItems.map((e) => <EventCard key={e.id} e={e} />)}
          </div>
        )}

        {pastItems.length > 0 && (
          <section className="pub-past">
            <h2 className="pub-subtitle">EVENT <span>SELESAI.</span></h2>
            <div className="pub-grid">
              {pastItems.map((e) => <EventCard key={e.id} e={e} past />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
