import Link from "next/link";
import type { Metadata } from "next";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TrackOrderLink from "@/components/commerce/TrackOrderLink";
import "../content.css";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi BEASTCLAN: data apa yang kami kumpulkan, untuk apa, dan hak Anda sebagai pengunjung.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true }
};

const UPDATED = "21 Desember 2026";

export default function PrivacyPage() {
  return (
    <div className="pub-page">
      <nav className="pub-top"><Link href="/" className="pub-brand">BEASTCLAN®</Link><span className="nav-right"><TrackOrderLink /><ThemeToggle /><Link href="/">← KEMBALI</Link></span></nav>
      <article className="pub-article legal">
        <p className="pub-meta">LEGAL</p>
        <h1 className="pub-title">KEBIJAKAN PRIVASI</h1>
        <p className="pub-lead">BEASTCLAN (“kami”) menghargai privasi Anda. Halaman ini menjelaskan data apa saja yang dicatat saat Anda mengunjungi website ini, dan bagaimana data tersebut digunakan.</p>

        <h2>1. Data yang kami catat</h2>
        <ul>
          <li><strong>Kunjungan halaman:</strong> nama halaman yang dibuka dan waktu kunjungan. Kami tidak menyimpan alamat IP.</li>
          <li><strong>Negara asal:</strong> hanya kode negara dua huruf (misalnya ID), yang diberikan oleh penyedia hosting.</li>
          <li><strong>Klik tombol:</strong> klik pada tombol tiket event atau pembelian merchandise, untuk mengetahui minat terhadap produk dan event.</li>
          <li><strong>Data pesanan merchandise:</strong> nama, nomor WhatsApp, metode pengambilan, alamat (jika dikirim), dan catatan. Data ini diisi di formulir pesanan dan dikirim melalui WhatsApp ke admin kami. Kami tidak menyimpannya di database website.</li>
        </ul>

        <h2>2. Penyimpanan di perangkat Anda</h2>
        <p>Keranjang belanja dan pilihan tema (terang atau gelap) disimpan di penyimpanan lokal browser Anda. Data ini tidak dikirim ke server dan dapat dihapus kapan saja melalui pengaturan browser.</p>

        <h2>3. Layanan pihak ketiga</h2>
        <p>Website ini menampilkan konten dari YouTube, Instagram, dan Google Fonts. Layanan tersebut dapat mencatat aktivitas Anda sesuai kebijakan privasi masing-masing. Pesanan yang dikirim melalui WhatsApp tunduk pada kebijakan WhatsApp.</p>

        <h2>4. Tujuan penggunaan</h2>
        <p>Data digunakan untuk memahami halaman dan event yang diminati, memproses pesanan merchandise, dan menjaga keamanan serta kelancaran website. Kami tidak menjual data Anda kepada pihak mana pun.</p>

        <h2>5. Lama penyimpanan</h2>
        <p>Data kunjungan dan klik disimpan selama masa operasional website untuk keperluan analisis, lalu dapat dihapus secara berkala. Data pesanan disimpan di percakapan WhatsApp sesuai kebutuhan transaksi.</p>

        <h2>6. Hak Anda</h2>
        <p>Anda berhak meminta informasi tentang data Anda, meminta perbaikan, atau meminta penghapusan data pesanan yang pernah Anda kirim. Hubungi kami di <a href="mailto:hello@beastclan.id">hello@beastclan.id</a>.</p>

        <h2>7. Perubahan kebijakan</h2>
        <p>Kebijakan ini dapat diperbarui sewaktu-waktu. Tanggal pembaruan terakhir: {UPDATED}.</p>

        <div className="pub-article-foot"><Link href="/" className="text-link">← KEMBALI KE BERANDA</Link></div>
      </article>
    </div>
  );
}
