"use client";

import { useActionState, useState } from "react";
import { usePathname } from "next/navigation";
import type { ContentType } from "@/lib/admin/config";
import type { FormState } from "@/lib/admin/actions";
import { compressImage } from "@/lib/admin/compressImage";
import TableEditor from "@/components/admin/TableEditor";
import { useDraft } from "@/lib/hooks/useDraft";

type Props = {
  type: ContentType;
  initial: Record<string, unknown>;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
};

type Val = string | boolean;

// Ubah nilai ISO dari database menjadi format datetime-local dalam WIB.
function toWibInput(value: unknown) {
  if (typeof value !== "string" || !value) return "";
  const d = new Date(new Date(value).getTime() + 7 * 3600 * 1000);
  return d.toISOString().slice(0, 16);
}

function toInitial(type: ContentType, initial: Record<string, unknown>): Record<string, Val> {
  const out: Record<string, Val> = {};
  for (const f of type.fields) {
    if (f.type === "image" || f.type === "table") continue;
    const v = initial[f.name];
    if (f.type === "checkbox") out[f.name] = Boolean(v);
    else if (f.type === "datetime") out[f.name] = toWibInput(v);
    else out[f.name] = v == null ? "" : String(v);
  }
  return out;
}

export function FormatPicker() {
  return (
    <div className="admin-field">
      <label htmlFor="image_format">Format gambar (otomatis dikonversi)</label>
      <select id="image_format" name="image_format" defaultValue="avif">
        <option value="avif">AVIF — ukuran paling kecil (browser modern)</option>
        <option value="webp">WebP — paling kompatibel</option>
      </select>
      <small>Upload JPG, PNG, WebP, atau HEIC dari HP. Hasil dikecilkan maksimal 2000 px.</small>
    </div>
  );
}

// Form admin terkontrol: isi tidak hilang setelah error, tanggal yang sudah terisi tetap terpilih,
// dan draf disimpan di browser sehingga tidak perlu mengetik ulang jika form tertutup tidak sengaja.
export default function ItemForm({ type, initial, action }: Props) {
  const pathname = usePathname();
  const draft = useDraft<Record<string, Val>>(`draft:${pathname}`, toInitial(type, initial));
  const values = draft.value;
  const set = (name: string, v: Val) => draft.setValue((prev) => ({ ...prev, [name]: v }));
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, undefined);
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
    <form action={formAction} className="admin-form" onSubmit={() => draft.clear()}>
      {type.fields.map((f) => {
        const id = `f-${f.name}`;

        if (f.type === "table") {
          return (
            <div key={f.name} className="admin-field">
              <label>{f.label}</label>
              <TableEditor name={f.name} initial={Array.isArray(initial[f.name]) ? (initial[f.name] as string[][]) : null} />
              {f.hint && <small>{f.hint}</small>}
            </div>
          );
        }

        if (f.type === "image") {
          const current = typeof initial[f.name] === "string" ? (initial[f.name] as string) : "";
          return (
            <div key={f.name} className="admin-field">
              <label htmlFor={id}>{f.label}</label>
              {current && (
                <div className="admin-preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={current} alt="" />
                </div>
              )}
              <input id={id} type="file" name={f.name} accept="image/*,.heic,.heif" onChange={shrink} />
              <input type="hidden" name={`${f.name}_current`} value={current} />
              <small>Pilih file baru untuk mengganti foto (akan dikecilkan otomatis). Biarkan kosong jika tidak ingin mengubah.</small>
            </div>
          );
        }

        if (f.type === "checkbox") {
          return (
            <label key={f.name} className="admin-check" htmlFor={id}>
              <input id={id} type="checkbox" name={f.name} checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} />
              <span>{f.label}</span>
            </label>
          );
        }

        const value = String(values[f.name] ?? "");
        return (
          <div key={f.name} className="admin-field">
            <label htmlFor={id}>
              {f.label}
              {f.required && " *"}
            </label>
            {f.type === "textarea" ? (
              <textarea id={id} name={f.name} rows={5} required={f.required} value={value} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === "select" ? (
              <select id={id} name={f.name} required={f.required} value={value} onChange={(e) => set(f.name, e.target.value)}>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                name={f.name}
                required={f.required}
                value={value}
                onChange={(e) => set(f.name, e.target.value)}
                type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "url" ? "url" : "text"}
                min={f.type === "number" ? 0 : undefined}
                step={f.type === "number" ? 1 : undefined}
                maxLength={f.type === "text" || f.type === "url" ? 500 : undefined}
              />
            )}
            {f.hint && <small>{f.hint}</small>}
          </div>
        );
      })}

      {type.fields.some((f) => f.type === "image") && <FormatPicker />}

      {state?.error && <p className="admin-error" role="alert">{state.error}</p>}

      <button type="submit" className="admin-btn" disabled={pending || busy}>
        {busy ? "MEMPROSES FOTO..." : pending ? "MENYIMPAN..." : "SIMPAN"}
      </button>
    </form>
  );
}
