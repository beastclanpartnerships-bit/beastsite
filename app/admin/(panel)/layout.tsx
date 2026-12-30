import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/lib/admin/actions";
import { contentTypes } from "@/lib/admin/config";
import { adminDisplayName } from "@/lib/admin/guard";
import ThemeToggle from "@/components/theme/ThemeToggle";
import "../admin.css";

export const dynamic = "force-dynamic";

// Lapisan kedua pengecekan login (selain proxy). Akses data tetap dibatasi RLS di database.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const name = adminDisplayName(user);

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <Link href="/admin" className="admin-brand">BEASTCLAN® <span>ADMIN</span></Link>
        <nav>
          {contentTypes.map((t) => (
            <Link key={t.key} href={`/admin/${t.key}`}>{t.label.toUpperCase()}</Link>
          ))}
          <Link href="/admin/pesanan">PESANAN</Link>
          <Link href="/admin/laporan">LAPORAN</Link>
          <Link href="/admin/log">LOG</Link>
          <Link href="/admin/site">FOTO BERANDA</Link>
          <Link href="/" target="_blank">LIHAT WEBSITE ↗</Link>
        </nav>
        <div className="admin-user">
          <ThemeToggle />
          <span>{name}</span>
          <form action={logout}>
            <button type="submit" className="admin-btn admin-btn-ghost">KELUAR</button>
          </form>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
