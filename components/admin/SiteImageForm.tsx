"use client";

import { useActionState, useState } from "react";
import { compressImage } from "@/lib/admin/compressImage";
import { saveSiteImages } from "@/lib/admin/siteActions";
import type { FormState } from "@/lib/admin/actions";

type Current = { hero_image: string | null; manifesto_image: string | null };

const SECTIONS = [
  { key: "hero_image", label: "FOTO HERO (BAGIAN ATAS BERANDA)", hint: "Landscape, minimal 1200 px. Tampil di sisi kanan hero." },
  { key: "manifesto_image", label: "FOTO MANIFESTO (BAGIAN TENGAH)", hint: "Portrait 4:5 lebih cocok. Tampil di sisi kiri manifesto." }
] as const;

export default function SiteImageForm({ current }: { current: Current }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSiteImages, undefined);
  const [busy, setBusy] = useState(false);

  async function shrink(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const small = await compressImage(file);
      if (small !== file) {
        const dt = new DataTransfer();
        dt.items.add(small);
        input.files = dt.files;
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form action={action} className="admin-form">
      {SECTIONS.map((s) => {
        const url = current[s.key];
        return (
          <fieldset key={s.key} className="admin-fieldset">
            <legend>{s.label}</legend>
            <div className="admin-preview">
              {url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={url} alt="" />
              ) : (
                <p className="admin-muted">Memakai foto bawaan website.</p>
              )}
            </div>
            <div className="admin-field">
              <label htmlFor={s.key}>Ganti foto</label>
              <input id={s.key} type="file" name={s.key} accept="image/*" onChange={shrink} />
              <small>{s.hint} Foto akan dikecilkan otomatis.</small>
            </div>
            {url && (
              <label className="admin-check">
                <input type="checkbox" name={`${s.key}_reset`} />
                <span>Kembalikan ke foto bawaan</span>
              </label>
            )}
          </fieldset>
        );
      })}

      {state?.error && <p className="admin-error" role="alert">{state.error}</p>}
      {"ok" in (state ?? {}) && <p className="admin-ok" role="status">Foto berhasil disimpan. Buka beranda untuk melihat perubahannya.</p>}

      <button type="submit" className="admin-btn" disabled={pending || busy}>
        {busy ? "MEMPROSES FOTO..." : pending ? "MENYIMPAN..." : "SIMPAN FOTO"}
      </button>
    </form>
  );
}
