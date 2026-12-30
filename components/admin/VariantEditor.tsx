"use client";

import { useActionState, useState } from "react";
import { saveVariants } from "@/lib/admin/variantActions";
import type { FormState } from "@/lib/admin/actions";

type Row = { size: string; stock: number };

// Atur stok per ukuran. Tombol − dan + untuk penyesuaian manual, lalu simpan.
export default function VariantEditor({ merchId, initial }: { merchId: string; initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial.length ? initial : [{ size: "S", stock: 0 }, { size: "M", stock: 0 }, { size: "L", stock: 0 }, { size: "XL", stock: 0 }]);
  const [state, action, pending] = useActionState<FormState, FormData>(saveVariants.bind(null, merchId), undefined);

  const update = (i: number, patch: Partial<Row>) => setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const bump = (i: number, d: number) => update(i, { stock: Math.max(0, rows[i].stock + d) });
  const total = rows.reduce((s, r) => s + r.stock, 0);

  return (
    <form action={action} className="admin-form stok-form">
      <input type="hidden" name="variants" value={JSON.stringify(rows)} />

      <div className="stok-list">
        {rows.map((r, i) => (
          <div className="stok-row" key={i}>
            <input className="stok-size" value={r.size} onChange={(e) => update(i, { size: e.target.value.toUpperCase() })} aria-label={`Ukuran baris ${i + 1}`} placeholder="Ukuran" maxLength={10} />
            <div className="stok-count">
              <button type="button" onClick={() => bump(i, -1)} aria-label={`Kurangi stok ${r.size}`}>−</button>
              <input type="number" min={0} value={r.stock} onChange={(e) => update(i, { stock: Math.max(0, Number(e.target.value) || 0) })} aria-label={`Stok ${r.size}`} />
              <button type="button" onClick={() => bump(i, 1)} aria-label={`Tambah stok ${r.size}`}>+</button>
            </div>
            <span className={`stok-badge ${r.stock === 0 ? "is-out" : r.stock <= 3 ? "is-low" : ""}`}>
              {r.stock === 0 ? "HABIS" : r.stock <= 3 ? "SISA SEDIKIT" : "TERSEDIA"}
            </span>
            <button type="button" className="stok-del" onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))} aria-label={`Hapus ukuran ${r.size}`}>Hapus</button>
          </div>
        ))}
      </div>

      <div className="table-actions">
        <button type="button" className="admin-btn admin-btn-ghost-dark" onClick={() => setRows((p) => [...p, { size: "", stock: 0 }])}>+ UKURAN</button>
        <span className="admin-muted">Total stok: <strong>{total}</strong> pcs</span>
      </div>

      {state?.error && <p className="admin-error" role="alert">{state.error}</p>}
      {state && "ok" in state && <p className="admin-ok" role="status">Stok berhasil disimpan.</p>}

      <button type="submit" className="admin-btn" disabled={pending}>{pending ? "MENYIMPAN..." : "SIMPAN STOK"}</button>
    </form>
  );
}
