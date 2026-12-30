import Link from "next/link";
import "./content.css";

export default function NotFound() {
  return (
    <div className="pub-page not-found">
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link></nav>
      <div className="pub-wrap nf-wrap">
        <p className="pub-meta">ERROR 404</p>
        <h1>HALAMAN<br /><span>HILANG.</span></h1>
        <p className="pub-lead">Link yang kamu buka tidak ada atau sudah dipindah.</p>
        <div className="card-actions">
          <Link className="pub-btn" href="/">KE BERANDA</Link>
          <Link className="pub-btn pub-btn-alt" href="/merch">MERCH</Link>
          <Link className="pub-btn pub-btn-alt" href="/events">EVENTS</Link>
        </div>
      </div>
    </div>
  );
}
