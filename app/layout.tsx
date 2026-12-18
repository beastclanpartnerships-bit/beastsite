import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // Ganti dengan domain production Beastclan sebelum launching.
  metadataBase: new URL("https://beastclan.id"),
  title: "BEASTCLAN® — Creative Culture from Probolinggo",
  description: "Independent creative collective rooted in hip-hop culture. Probolinggo, East Java.",
  keywords: ["Beastclan", "Hip-hop", "Creative Studio", "Probolinggo", "East Java"],
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "BEASTCLAN® — Creative Culture from Probolinggo",
    description: "Independent creative collective rooted in hip-hop culture. Probolinggo, East Java.",
    type: "website",
    locale: "id_ID",
    siteName: "BEASTCLAN"
  }
};

export const viewport: Viewport = {
  themeColor: "#770403",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: ekstensi browser (mis. atribut crxemulator) sering menambah atribut ke <html>/<body> sebelum React memuat.
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
