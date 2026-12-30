import type { Metadata, Viewport } from "next";
import Script from "next/script";
import NoticeHost from "@/components/popup/NoticeHost";
import BackToTop from "@/components/nav/BackToTop";
import "./globals.css";

const SITE_DESC = "BEASTCLAN — independent creative collective hip-hop dari Probolinggo, Jawa Timur. Event, musik, merchandise resmi, dan berita komunitas.";

export const metadata: Metadata = {
  // Ganti dengan domain production Beastclan sebelum launching.
  metadataBase: new URL("https://beastclan.id"),
  title: {
    default: "BEASTCLAN® — Be LOUD as FUCK | Hip-hop Collective Probolinggo",
    template: "%s — BEASTCLAN®"
  },
  description: SITE_DESC,
  applicationName: "BEASTCLAN",
  keywords: ["Beastclan", "hip hop Probolinggo", "komunitas hip hop", "merch hip hop", "creative collective", "event hip hop Jawa Timur", "beastclan merch"],
  authors: [{ name: "BEASTCLAN" }],
  creator: "BEASTCLAN",
  alternates: { canonical: "/" },
  icons: { icon: "/images/ICONBC.png", apple: "/images/ICONBC.png" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: {
    title: "BEASTCLAN® — Be LOUD as FUCK",
    description: SITE_DESC,
    type: "website",
    locale: "id_ID",
    siteName: "BEASTCLAN",
    url: "https://beastclan.id"
  },
  twitter: { card: "summary_large_image", title: "BEASTCLAN® — Be LOUD as FUCK", description: SITE_DESC }
};

// Terapkan tema sebelum halaman tampil (mengikuti pilihan pengguna, atau sistem bila belum memilih).
const themeScript = `(function(){try{var t=localStorage.getItem('beastclan-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})();`;

export const viewport: Viewport = {
  themeColor: "#770403",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: ekstensi browser (mis. atribut crxemulator) sering menambah atribut ke <html>/<body> sebelum React memuat.
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Script id="beastclan-theme" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <BackToTop />
        <NoticeHost />
      </body>
    </html>
  );
}
