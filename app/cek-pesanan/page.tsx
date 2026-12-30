import Link from "next/link";
import type { Metadata } from "next";
import ThemeToggle from "@/components/theme/ThemeToggle";
import OrderTracker from "@/components/commerce/OrderTracker";
import "../content.css";

export const metadata: Metadata = {
  title: "Cek Status Pesanan",
  description: "Lacak status pesanan merchandise BEASTCLAN menggunakan kode transaksi dan 3 angka terakhir nomor WhatsApp."
};

export default async function CekPesananPage({ searchParams }: { searchParams: Promise<{ kode?: string }> }) {
  const { kode } = await searchParams;
  const initialCode = (kode ?? "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 30);

  return (
    <div className="pub-page">
      <nav className="pub-top">
        <Link href="/" className="pub-brand">BEASTCLAN®</Link>
        <span className="nav-right">
          <ThemeToggle />
          <Link href="/merch">MERCH</Link>
          <Link href="/">← KEMBALI</Link>
        </span>
      </nav>
      <div className="pub-wrap">
        <h1>CEK STATUS<br /><span>PESANAN.</span></h1>
        <p className="pub-intro">
          Masukkan kode transaksi yang kamu dapatkan saat checkout beserta 3 angka terakhir nomor WhatsApp yang dicantumkan. Tanpa perlu login.
        </p>
        <OrderTracker initialCode={initialCode} />
      </div>
    </div>
  );
}

