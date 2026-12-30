import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getContentType, type ContentType } from "@/lib/admin/config";
import { deleteItem } from "@/lib/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function ListPage({ params }: { params: Promise<{ type: string }> }) {
  const { type: typeKey } = await params;
  const type = getContentType(typeKey);
  if (!type) notFound();

  const supabase = await createClient();
  const listed = type.fields.filter((f) => f.listed).map((f) => f.name);
  const { data } = await supabase
    .from(type.key)
    .select("*")
    .order("created_at", { ascending: false });
  const rows = data as Record<string, unknown>[] | null;

  return (
    <>
      <Link href="/admin" className="admin-back">← KEMBALI KE DASHBOARD</Link>
      <div className="admin-head">
        <h1 className="admin-title">{type.label.toUpperCase()}</h1>
        <Link href={`/admin/${type.key}/new`} className="admin-btn">+ TAMBAH BARU</Link>
      </div>

      {!rows?.length ? (
        <p className="admin-muted">Belum ada data. Klik &quot;Tambah baru&quot; untuk memulai.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                {listed.map((name) => (
                  <th key={name}>{labelOf(type, name)}</th>
                ))}
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row.id)}>
                  {listed.map((name) => (
                    <td key={name}>{display(name, row[name])}</td>
                  ))}
                  <td className="admin-actions">
                    {type.key === "merch" && <Link href={`/admin/stok/${row.id}`}>STOK UKURAN</Link>}
                    {type.key === "events" && <Link href={`/admin/foto-event/${row.id}`}>FOTO</Link>}
                    <Link href={`/admin/${type.key}/${row.id}`}>UBAH</Link>
                    <DeleteButton
                      label={String(row.title ?? row.name ?? "item ini")}
                      action={deleteItem.bind(null, type.key, String(row.id))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function labelOf(type: ContentType, name: string) {
  return type.fields.find((f) => f.name === name)?.label ?? name;
}

function display(name: string, value: unknown) {
  if (typeof value === "boolean") return value ? "✔ Aktif / Tayang" : "Nonaktif / Draf";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(new Date(value).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ") + " WIB";
  }
  if (name === "price_idr" && typeof value === "number") return `Rp ${value.toLocaleString("id-ID")}`;
  if (value == null || value === "") return "—";
  return String(value);
}
