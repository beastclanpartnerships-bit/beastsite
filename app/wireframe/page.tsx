import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "./wireframe.css";

// Halaman internal untuk persiapan konten. Jangan diindeks mesin pencari.
export const metadata: Metadata = {
  title: "Wireframe — BEASTCLAN",
  robots: { index: false, follow: false }
};

const slots = [
  { file: "hero.svg", label: "HERO / FOTO UTAMA", ratio: "wide" },
  { file: "manifesto.svg", label: "MANIFESTO / FOTO CREW", ratio: "tall" },
  { file: "project-01.svg", label: "PROJECT 01 / EVENT", ratio: "wide" },
  { file: "project-02.svg", label: "PROJECT 02 / MUSIC", ratio: "square" },
  { file: "project-03.svg", label: "PROJECT 03 / STREET", ratio: "square" }
];

export default function WireframePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="wireframe-page">
      <header className="wf-header"><Link href="/">← KEMBALI KE WEBSITE</Link><span>BEASTCLAN® / EDITABLE VISUAL WIREFRAME</span></header>
      <section className="wf-intro"><p>CREATIVE COLLECTIVE — PROBOLINGGO</p><h1>YOUR STORY.<br /><em>YOUR VISUALS.</em></h1><p>Halaman panduan untuk mengganti foto placeholder dengan dokumentasi asli Beastclan.</p></section>
      <section className="wf-slots">
        {slots.map((slot, i) => (
          <article className={`wf-slot ${slot.ratio}`} key={slot.file}>
            <div className="wf-image"><span>DROP YOUR PHOTO HERE</span></div>
            <div className="wf-slot-info"><b>{slot.label}</b><code>public/images/{slot.file}</code><small>Slot {String(i + 1).padStart(2, "0")} — ganti file dengan nama yang sama</small></div>
          </article>
        ))}
      </section>
      <section className="wf-notes">
        <h2>HOW TO REPLACE</h2>
        <ol>
          <li>Siapkan foto milik Beastclan dalam format JPG atau WebP yang sudah dikompres.</li>
          <li>Simpan di folder <code>public/images/</code> dengan nama yang tertera di setiap slot.</li>
          <li>Jika ekstensinya bukan .svg, ubah path di <code>app/globals.css</code> (hero, manifesto) dan <code>app/page.tsx</code> (project cards).</li>
          <li>Refresh website. Tidak perlu mengubah layout atau komponen.</li>
        </ol>
        <p>Rekomendasi: foto hero landscape 16:9, foto manifesto portrait 4:5, dan foto project landscape 3:2.</p>
      </section>
      <footer className="wf-footer">BEASTCLAN® — KEEP IT RAW. KEEP IT REAL.</footer>
    </main>
  );
}
