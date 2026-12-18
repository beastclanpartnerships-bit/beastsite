"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Music2, Menu, Disc3, Plus, Minus, Play } from "lucide-react";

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

const projects = [
  { no: "01", type: "VISUAL CAMPAIGN / 2025", name: "NO RULES, JUST RHYTHM", desc: "Visual identity & campaign direction", image: "/images/project-01.svg" },
  { no: "02", type: "LIVE SESSION / 2025", name: "BLOCK PARTY VOL. 01", desc: "A night for the culture", image: "/images/project-02.svg" },
  { no: "03", type: "STREET PHOTOGRAPHY / 2024", name: "THE CITY IS OURS", desc: "Stories from the streets", image: "/images/project-03.svg" }
];

const tickerItems = [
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

export default function Home() {
  const [openDiscipline, setOpenDiscipline] = useState<number | null>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tickerPaused, setTickerPaused] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#top" aria-label="Beastclan home">
          <span className="brand-mark">B<span>✳</span></span>
          <span>BEASTCLAN<small>CREATIVE COLLECTIVE®</small></span>
        </a>
        <div className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          <a onClick={closeMenu} href="#about">WHO WE ARE</a>
          <a onClick={closeMenu} href="#work">THE WORK</a>
          <a onClick={closeMenu} href="#culture">THE CULTURE</a>
          <a onClick={closeMenu} href="#contact">CONNECT</a>
        </div>
        <a className="nav-cta" href="#contact">LET&apos;S CREATE <ArrowUpRight size={15} /></a>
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
            <span className="sticker sticker-hero">LOUD BY DESIGN ✳</span>
            <p className="eyebrow">WE DON&apos;T FOLLOW THE BEAT.</p>
            <h1>WE <span className="outline">MAKE</span><br />THE <span className="acid">NOISE<span className="star">✳</span></span></h1>
            <div className="hero-bottomline">
              <span>RAW ENERGY. REAL PEOPLE.<br />ONE CULTURE. NO LIMITS.</span>
              <a href="#about" className="round-link" aria-label="Scroll to introduction"><ArrowDownRight size={28} /></a>
            </div>
          </div>
          <div className="hero-photo"><div className="photo-label">FIG. 001 — THE MOVEMENT</div></div>
          <div className="vertical-note">BUILT FROM THE GROUND UP • SINCE DAY ONE •</div>
        </div>

        <div className="ticker-bar">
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
        <div className="manifesto-image">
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

      <section className="work section-pad" id="work">
        <div className="section-kicker"><span>05 / SELECTED ACTIVITIES</span><span>MADE WITH INTENTION. NEVER BY ACCIDENT.</span></div>
        <div className="work-heading">
          <h2>OUT IN<br />THE <span>WILD.</span></h2>
          <p>A glimpse of the energy<br />we put into the world.</p>
        </div>
        <div className="project-grid">
          {projects.map((p) => (
            <article className="project-card" key={p.no}>
              <span className="tape tape-card" aria-hidden="true" />
              <div className="project-image" style={{ backgroundImage: `linear-gradient(0deg,#1115,#1110), url('${p.image}')` }}>
                <span className="project-no">{p.no} / 03</span>
                <span className="project-open"><ArrowUpRight /></span>
              </div>
              <div className="project-meta"><span>{p.type}</span><span>↗</span></div>
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
            </article>
          ))}
        </div>
        <p className="work-note">PORTFOLIO VISUALS — GANTI PLACEHOLDER DENGAN ARSIP BEASTCLAN.</p>
      </section>

      <section className="instagram-section section-pad" id="instagram">
        <div className="section-kicker"><span>06 / FROM THE FEED</span><span>REAL MOMENTS. REAL PEOPLE.</span></div>
        <div className="instagram-heading">
          <h2>FOLLOW<br /><span>THE CLAN.</span></h2>
          <a className="text-link" href="https://www.instagram.com/p/DeE2_dukjLF/" target="_blank" rel="noreferrer"><InstagramIcon size={17} /> VIEW ON INSTAGRAM <ArrowUpRight size={17} /></a>
        </div>
        <div className="instagram-embed">
          <span className="tape tape-top" aria-hidden="true" />
          <iframe src="https://www.instagram.com/p/DeE2_dukjLF/embed" title="Postingan Instagram Beastclan" loading="lazy" allow="encrypted-media; picture-in-picture" />
        </div>
      </section>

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
        <div className="section-kicker"><span>07 / MAKE SOME NOISE</span><span>OPEN FOR COLLABORATION</span></div>
        <div className="contact-main">
          <div>
            <p className="eyebrow">GOT AN IDEA? A BEAT? A BIG DREAM?</p>
            <h2>LET&apos;S<br /><span>BUILD.</span></h2>
          </div>
          <a className="contact-circle" href="https://www.instagram.com/" target="_blank" rel="noreferrer">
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
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><InstagramIcon /> INSTAGRAM</a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer"><YoutubeIcon /> YOUTUBE</a>
              <a href="https://open.spotify.com/" target="_blank" rel="noreferrer"><Music2 size={18} /> SPOTIFY</a>
            </div>
          </div>
          <div className="contact-email">
            <span className="mini-label">DROP US A LINE</span>
            <a href="mailto:hello@beastclan.id">HELLO@BEASTCLAN.ID <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <footer>
        <a className="footer-brand" href="#top">BEASTCLAN<span>®</span></a>
        <span>INDEPENDENT CREATIVE COLLECTIVE — PROBOLINGGO</span>
        <span>© 2026 BEASTCLAN. ALL RIGHTS RESERVED.</span>
        <a href="#top" className="back-top">BACK TO TOP ↑</a>
      </footer>
    </main>
  );
}
