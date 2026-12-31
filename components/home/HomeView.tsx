"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Music2, Menu, Disc3, Plus, Minus, Play } from "lucide-react";
import TrackedLink from "@/components/analytics/TrackedLink";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import { KIND_LABEL, type ArticleItem, type EventItem, type InstagramPost, type MerchItem } from "@/lib/content/types";
import { fmtDate } from "@/lib/content/format";

/* Ikon brand dibuat inline karena lucide-react 1.x sudah tidak menyediakan ikon brand. */
function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const disciplines = [
  { no: "01", title: "HIP-HOP CULTURE", short: "Rap, beat, DJ, dance & everything in between.", detail: "Hip-hop bukan cuma genre musik. Ini bahasa, sejarah, energi, dan ruang berekspresi. Kami merayakannya lewat rap, beatmaking, DJ, breaking, graffiti, cypher, dan kolaborasi lintas disiplin.", tags: ["RAP & MC", "BEATMAKING", "DJ CULTURE", "DANCE", "GRAFFITI"] },
  { no: "02", title: "CREATIVE PRODUCTION", short: "Visual direction, photography, film & design.", detail: "Mengubah ide menjadi karya visual yang punya karakter. Mulai dari konsep kreatif, fotografi, video, artwork musik, desain grafis, sampai dokumentasi event.", tags: ["ART DIRECTION", "PHOTOGRAPHY", "VIDEO", "GRAPHIC DESIGN"] },
  { no: "03", title: "COMMUNITY MOVEMENT", short: "Building spaces, connecting people, making noise.", detail: "Membangun ruang aman untuk bertemu, belajar, tampil, dan tumbuh bersama. Kami percaya skena lokal akan kuat ketika orang-orangnya saling mendukung.", tags: ["EVENTS", "WORKSHOP", "COLLABORATION", "LOCAL SCENE"] }
];

const tickerItems = [
  "BE LOUD AS FUCK",
  "HIP-HOP IS OUR LANGUAGE",
  "CREATIVITY IS OUR WEAPON",
  "PROBOLINGGO TO THE WORLD",
  "STAY RAW STAY REAL"
];

function TickerRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <span aria-hidden={hidden || undefined}>
      {tickerItems.map((item) => (
        <span key={item}>{item} <b>✳</b> </span>
      ))}
    </span>
  );
}

type Props = {
  events: EventItem[];
  articles: ArticleItem[];
  merch: MerchItem[];
  instagramPosts: InstagramPost[];
  heroImage: string | null;
  manifestoImage: string | null;
};

export default function HomeView({ events, articles, merch, instagramPosts, heroImage, manifestoImage }: Props) {
  const [openDiscipline, setOpenDiscipline] = useState<number | null>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tickerPaused, setTickerPaused] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <PageViewTracker />

      <nav className="nav">
        <a className="brand" href="#top" aria-label="Beastclan home">
          <img src="/images/ICONBC.png" alt="Beastclan icon" className="brand-icon" width={100} height={100} />
          <span>BEASTCLAN<small>CREATIVE COLLECTIVE®</small></span>
        </a>
        <div className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          <a onClick={closeMenu} href="#about">WHO WE ARE</a>
          <a onClick={closeMenu} href="#work">THE WORK</a>
          <a onClick={closeMenu} href="#culture">THE CULTURE</a>
          <a onClick={closeMenu} href="#contact">CONNECT</a>
          <Link href="/events" onClick={closeMenu}>EVENTS</Link>
          <Link href="/news" onClick={closeMenu}>NEWS</Link>
          <Link href="/merch" onClick={closeMenu}>MERCH</Link>
        </div>
        <div className="nav-right">
          <TrackOrderLink />
          <ThemeToggle />
          <a className="nav-cta" href="#contact">LET&apos;S CREATE <ArrowUpRight size={15} /></a>
        </div>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>
          <Menu />
        </button>
      </nav>

      <section className="hero" id="top">
        <div className="hero-topline">
          <span><i className="live-dot" /> INDEPENDENT CREATIVE COLLECTIVE</span>
          <span>PROBOLINGGO, EAST JAVA — ID</span>
        </div>

        <div className="hero-art">
          <div className="hero-stamp">EST.<br /><b>20<br />19</b></div>
          <div className="hero-title-wrap">
            <span className="sticker sticker-hero">BE LOUD AS FUCK ✳</span>
            <p className="eyebrow">WE DON&apos;T FOLLOW THE BEAT.</p>
            <h1>WE <span className="outline">MAKE</span><br />THE <span className="acid">NOISE<span className="star">✳</span></span></h1>
            <div className="hero-bottomline">
              <span>RAW ENERGY. REAL PEOPLE.<br />ONE CULTURE. NO LIMITS.</span>
              <a href="#about" className="round-link" aria-label="Scroll to introduction"><ArrowDownRight size={28} /></a>
            </div>
          </div>
          <div
            className="hero-photo"
            style={{ backgroundImage: `linear-gradient(0deg, #1119, #1110), url('${heroImage ?? "/images/hero.svg"}')` }}
          >
            <div className="photo-label">FIG. 001 — THE MOVEMENT</div>
          </div>
          <div className="vertical-note">BUILT FROM THE GROUND UP • SINCE DAY ONE •</div>
        </div>

        <div className="ticker-controls">
          <button className="ticker-toggle" onClick={() => setTickerPaused(!tickerPaused)} aria-pressed={tickerPaused}>
            {tickerPaused ? "▶ PLAY TICKER" : "❚❚ PAUSE TICKER"}
          </button>
        </div>
        <div className={`ticker ${tickerPaused ? "is-paused" : ""}`} role="region" aria-label="Beastclan slogans">
          <div className="ticker-track">
            <TickerRow />
            <TickerRow hidden />
          </div>
        </div>
      </section>

      <section className="intro section-pad" id="about">
        <div className="section-kicker"><span>01 / THE INTRODUCTION</span><span>NOT JUST A NAME. A WAY OF LIFE.</span></div>
        <div className="intro-grid">
          <h2>WE ARE<br />THE <span className="highlight">CULTURE.</span></h2>
          <div className="intro-copy">
            <p className="big-copy">Lahir dari jalanan, tumbuh dari pertemanan, digerakkan oleh kreativitas.</p>
            <p>Beastclan adalah creative collective yang berakar pada hip-hop culture. Kami mempertemukan para kreator, musisi, seniman, dan para penggerak lokal untuk menciptakan sesuatu yang punya karakter — bukan sekadar mengikuti tren.</p>
            <a className="text-link" href="#culture">GET TO KNOW US <ArrowUpRight size={17} /></a>
          </div>
        </div>
        <div className="scribble" aria-hidden="true">NO<br />IMITATION.</div>
      </section>

      <section className="manifesto">
        <div
          className="manifesto-image"
          style={{ backgroundImage: `linear-gradient(0deg, #17151466, #17151422), url('${manifestoImage ?? "/images/manifesto.svg"}')` }}
        >
          <span className="halftone" aria-hidden="true" />
          <span className="manifesto-tag">OUR CODE / 001</span>
        </div>
        <div className="manifesto-content">
          <span className="section-kicker light">02 / THE MINDSET</span>
          <h2>STAY<br /><span>HUNGRY.</span><br />STAY<br />UNCOMMON.</h2>
          <p>Kami percaya setiap sudut kota punya cerita. Setiap orang punya suara. Dan setiap ide layak diberi ruang untuk tumbuh.</p>
          <div className="manifesto-sign">BEASTCLAN® <span>— PROBOLINGGO</span></div>
        </div>
      </section>

      <section className="disciplines section-pad" id="culture">
        <div className="section-kicker"><span>03 / WHAT WE DO</span><span>OUR PLAYGROUND HAS NO WALLS</span></div>
        <div className="discipline-heading">
          <h2>MORE THAN<br /><span>AESTHETICS.</span></h2>
          <p>Different talents. One frequency.<br />Choose a lane and explore.</p>
        </div>
        <div className="discipline-list">
          {disciplines.map((d, i) => (
            <article className={`discipline-item ${openDiscipline === i ? "is-open" : ""}`} key={d.no}>
              <button className="discipline-row" onClick={() => setOpenDiscipline(openDiscipline === i ? null : i)} aria-expanded={openDiscipline === i}>
                <span className="discipline-no">{d.no}</span>
                <span className="discipline-title-wrap"><strong>{d.title}</strong><small>{d.short}</small></span>
                <span className="discipline-toggle">{openDiscipline === i ? <Minus /> : <Plus />}</span>
              </button>
              {openDiscipline === i && (
                <div className="discipline-detail">
                  <p>{d.detail}</p>
                  <div className="discipline-tags">{d.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <div className="caution" aria-hidden="true" />

      <section className="music-section section-pad" id="music">
        <div className="section-kicker"><span>04 / SOUND OF THE CLAN</span><span>OUR FIRST RELEASE</span></div>
        <div className="music-grid">
          <div className="music-copy">
            <p className="eyebrow">TURN IT UP.</p>
            <h2>MADE OF<br /><span>OUR SOUND.</span></h2>
            <p>Dengarkan rilisan pertama Beastclan. Putar, bagikan, dan bawa energi ini ke mana pun kamu pergi.</p>
            <a className="text-link" href="https://www.youtube.com/watch?v=gjSiMVy_6ns" target="_blank" rel="noreferrer">WATCH ON YOUTUBE <ArrowUpRight size={17} /></a>
          </div>
          <div className="video-frame">
            <span className="tape tape-top" aria-hidden="true" />
            <iframe
              src="https://www.youtube.com/embed/gjSiMVy_6ns?si=6nbwwCrZ0Oftvp6B"
              title="Lagu pertama Beastclan di YouTube"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <div className="embed-caption"><Play size={13} /> BEASTCLAN — FIRST RELEASE</div>
          </div>
        </div>
      </section>

      {events.length > 0 && (
        <section className="work section-pad" id="work">
          <div className="section-kicker"><span>05 / EVENTS</span><span>DARI CLAN, UNTUK CLAN.</span></div>
          <div className="work-heading">
            <h2>OUT IN<br />THE <span>WILD.</span></h2>
            <p>Event dan kegiatan terbaru<br />dari Beastclan.</p>
          </div>
          <div className="project-grid">
            {events.map((e, i) => (
              <article className="project-card" key={e.id}>
                <span className="tape tape-card" aria-hidden="true" />
                <div className="project-image" style={{ backgroundImage: e.image_url ? `url('${e.image_url}')` : undefined }}>
                  <span className="project-no">{String(i + 1).padStart(2, "0")} / {String(events.length).padStart(2, "0")}</span>
                  {e.ticket_url && (
                    <TrackedLink className="project-open" href={e.ticket_url} item={`event:${e.id}`} external ariaLabel="Buka link tiket">
                      <ArrowUpRight />
                    </TrackedLink>
                  )}
                </div>
                <div className="project-meta"><span>{fmtDate(e.event_date)}</span><span>{e.location ?? ""}</span></div>
                <h3><Link className="card-stretch" href={`/events/${e.id}`}>{e.title}</Link></h3>
                {e.description && <p>{e.description}</p>}
              </article>
            ))}
          </div>
          <div className="section-more"><Link className="text-link" href="/events">SEMUA EVENT <ArrowUpRight size={17} /></Link></div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="news-section section-pad" id="news">
          <div className="section-kicker"><span>06 / NEWS</span><span>ARTIKEL &amp; PENGUMUMAN</span></div>
          <div className="work-heading">
            <h2>LATEST<br /><span>FROM THE CLAN.</span></h2>
          </div>
          <div className="news-grid">
            {articles.map((a) => (
              <article className="news-card" key={a.id}>
                <div className="news-cover" style={{ backgroundImage: a.cover_url ? `url('${a.cover_url}')` : undefined }} />
                <small>{KIND_LABEL[a.kind]}{a.published_at ? ` — ${fmtDate(a.published_at)}` : ""}</small>
                <h3><Link className="card-stretch" href={`/news/${a.slug}`}>{a.title}</Link></h3>
                {a.excerpt && <p>{a.excerpt}</p>}
                <Link className="text-link" href={`/news/${a.slug}`}>BACA <ArrowUpRight size={16} /></Link>
              </article>
            ))}
          </div>
          <div className="section-more"><Link className="text-link" href="/news">SEMUA BERITA <ArrowUpRight size={17} /></Link></div>
        </section>
      )}

      {merch.length > 0 && (
        <section className="merch-section section-pad" id="merch">
          <div className="section-kicker"><span>07 / MERCH</span><span>WEAR THE CULTURE</span></div>
          <div className="work-heading">
            <h2>MERCH<br /><span>DROP.</span></h2>
          </div>
          <div className="merch-grid">
            {merch.map((m) => {
              const soldOut = m.stock === 0;
              return (
                <article className="merch-card" key={m.id}>
                  <div className="merch-img" style={{ backgroundImage: m.image_url ? `url('${m.image_url}')` : undefined }} />
                  <div className="merch-body">
                    <small>{soldOut ? "HABIS" : m.stock != null ? `STOK ${m.stock}` : "READY"}</small>
                    <h3><Link className="card-stretch" href={`/merch/${m.id}`}>{m.name}</Link></h3>
                    <strong>Rp {m.price_idr.toLocaleString("id-ID")}</strong>
                    <Link className="pub-btn" href={`/merch/${m.id}`}>{soldOut ? "LIHAT PRODUK" : "PILIH UKURAN ›"}</Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="section-more"><Link className="text-link" href="/merch">SEMUA MERCH <ArrowUpRight size={17} /></Link></div>
        </section>
      )}

      {instagramPosts.length > 0 && (
        <section className="instagram-section section-pad" id="instagram">
          <div className="section-kicker"><span>08 / FROM THE FEED</span><span>REAL MOMENTS. REAL PEOPLE.</span></div>
          <div className="instagram-heading">
            <h2>FOLLOW<br /><span>THE CLAN.</span></h2>
            <a className="text-link" href={instagramPosts[0].post_url} target="_blank" rel="noreferrer"><InstagramIcon size={17} /> VIEW ON INSTAGRAM <ArrowUpRight size={17} /></a>
          </div>
          <div className="instagram-grid">
            {instagramPosts.map((p) => (
              <div className="instagram-embed" key={p.id}>
                <span className="tape tape-top" aria-hidden="true" />
                <iframe
                  src={`${p.post_url}embed`}
                  title={p.caption || "Postingan Instagram Beastclan"}
                  loading="lazy"
                  allow="encrypted-media; picture-in-picture"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="statement">
        <div className="statement-top"><Disc3 size={34} /><span>INDEPENDENT BY NATURE</span><span>LOUD BY DESIGN</span></div>
        <h2>LOCAL ROOTS.<br /><span>GLOBAL MINDSET.</span></h2>
        <div className="statement-bottom">
          <span>FROM PROBOLINGGO<br />WITH CULTURE.</span>
          <span className="statement-star">✳</span>
          <span>WE ARE<br />BEASTCLAN®</span>
        </div>
      </section>

      <div className="caution" aria-hidden="true" />

      <section className="contact section-pad" id="contact">
        <div className="section-kicker"><span>09 / MAKE SOME NOISE</span><span>OPEN FOR COLLABORATION</span></div>
        <div className="contact-main">
          <div>
            <p className="eyebrow">GOT AN IDEA? A BEAT? A BIG DREAM?</p>
            <h2>LET&apos;S<br /><span>BUILD.</span></h2>
          </div>
          <a className="contact-circle" href="https://www.instagram.com/beast_clannn/" target="_blank" rel="noreferrer">
            <span>START A<br />CONVERSATION</span>
            <ArrowUpRight size={34} />
          </a>
        </div>
        <div className="contact-bottom">
          <div>
            <span className="mini-label">FIND THE CLAN</span>
            <p>Probolinggo, Jawa Timur<br />Indonesia</p>
          </div>
          <div>
            <span className="mini-label">FOLLOW THE MOVEMENT</span>
            <div className="socials">
              <a href="https://www.instagram.com/beast_clannn/" target="_blank" rel="noreferrer"><InstagramIcon /> INSTAGRAM</a>
              <a href="https://www.youtube.com/@BeastClannn" target="_blank" rel="noreferrer"><YoutubeIcon /> YOUTUBE</a>
              <a href="https://open.spotify.com/artist/31UeeLiDEoaOCNYDJXmqv2?si=f7e3fdcd915b46eb" target="_blank" rel="noreferrer"><Music2 size={18} /> SPOTIFY</a>
            </div>
          </div>
          <div className="contact-email">
            <span className="mini-label">DROP US A LINE</span>
            <a href="mailto:beastclanpartnerships@gmail.com">beastclanpartnerships@gmail.com <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-top">
          <a className="footer-brand" href="#top">
            <img src="/images/ICONBC.png" alt="" className="footer-icon" width={56} height={56} />
            <span>BEASTCLAN<em>®</em></span>
          </a>
        </div>
        <div className="footer-meta">
          <span>INDEPENDENT CREATIVE COLLECTIVE — PROBOLINGGO</span>
          <span>© 2026 BEASTCLAN. ALL RIGHTS RESERVED.</span>
          <Link href="/privacy" className="footer-link">KEBIJAKAN PRIVASI</Link>
        </div>
      </footer>
    </main>
  );
}
