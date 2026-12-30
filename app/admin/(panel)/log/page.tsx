import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Row = {
  id: number;
  created_at: string;
  actor_name: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  summary: string | null;
  ip: string | null;
};

function fmtWib(iso: string) {
  return new Date(new Date(iso).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ") + " WIB";
}

export default async function LogPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const search = (q ?? "").replace(/[%_,()]/g, "").slice(0, 50).trim();
  const supabase = await createClient();
  let query = supabase.from("audit_logs").select("id, created_at, actor_name, action, entity, entity_id, summary, ip")
    .order("created_at", { ascending: false }).limit(300);
  if (search) query = query.ilike("actor_name", `%${search}%`);
  const { data } = await query;
  const rows = (data as Row[] | null) ?? [];

  return (
    <>
      <Link href="/admin" className="admin-back">← KEMBALI KE DASHBOARD</Link>
      <h1 className="admin-title">LOG AKTIVITAS</h1>
      <p className="admin-muted">Setiap tindakan admin tercatat di sini: login, tambah, ubah, hapus, stok, pesanan, dan foto. Catatan tidak bisa diubah atau dihapus dari panel.</p>

      <form className="log-filter" method="get">
        <input name="q" defaultValue={search} placeholder="Cari nama admin" aria-label="Cari nama admin" maxLength={50} />
        <button type="submit" className="admin-btn">CARI</button>
        {search && <Link href="/admin/log" className="admin-btn admin-btn-ghost-dark">RESET</Link>}
      </form>

      {!rows.length ? (
        <p className="admin-muted" style={{ marginTop: 24 }}>Belum ada catatan. Jalankan supabase/security-logs.sql jika tabel log belum dibuat.</p>
      ) : (
        <div className="admin-table-wrap" style={{ marginTop: 22 }}>
          <table className="admin-table log-table">
            <thead>
              <tr><th>Waktu</th><th>Admin</th><th>Aksi</th><th>Ringkasan</th><th>IP</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="Waktu">{fmtWib(r.created_at)}</td>
                  <td data-label="Admin"><strong>{r.actor_name ?? "—"}</strong></td>
                  <td data-label="Aksi"><span className="log-action">{r.action}</span>{r.entity && <small> · {r.entity}</small>}</td>
                  <td data-label="Ringkasan">{r.summary ?? "—"}</td>
                  <td data-label="IP"><code>{r.ip ?? "—"}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
