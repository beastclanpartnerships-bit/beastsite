"use server";

import { revalidatePath } from "next/cache";
import { requireTeam, audit } from "@/lib/admin/guard";
import type { FormState } from "@/lib/admin/actions";

// Stok per ukuran diatur manual oleh admin (tambahan atau koreksi). Pesanan selesai juga mengubah stok otomatis.
export async function saveVariants(merchId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const team = await requireTeam();

  let rows: { size: string; stock: number }[];
  try {
    const raw = JSON.parse(String(formData.get("variants") ?? "[]"));
    if (!Array.isArray(raw) || raw.length > 50) throw new Error();
    rows = raw.map((r) => ({
      size: String(r.size ?? "").trim().toUpperCase().slice(0, 10),
      stock: Math.min(100000, Math.max(0, Math.floor(Number(r.stock) || 0)))
    }));
  } catch {
    return { error: "Data stok tidak valid." };
  }
  rows = rows.filter((r) => r.size !== "");
  if (rows.some((r) => !/^[A-Z0-9 .\-]{1,10}$/.test(r.size))) return { error: "Nama ukuran hanya boleh huruf, angka, spasi, titik, atau strip." };
  const sizes = rows.map((r) => r.size);
  if (new Set(sizes).size !== sizes.length) return { error: "Ada ukuran yang sama dua kali." };

  const { data: before } = await team.supabase.from("merch_variants").select("size, stock").eq("merch_id", merchId);
  const { error: delError } = await team.supabase.from("merch_variants").delete().eq("merch_id", merchId);
  if (delError) return { error: `Gagal menyimpan: ${delError.message}` };
  if (rows.length) {
    const { error } = await team.supabase.from("merch_variants").insert(
      rows.map((r, i) => ({ merch_id: merchId, size: r.size, stock: r.stock, sort_order: i }))
    );
    if (error) return { error: `Gagal menyimpan: ${error.message}` };
  }

  const changes = rows.map((r) => {
    const old = before?.find((b) => b.size === r.size)?.stock;
    return old === undefined ? `${r.size}: baru ${r.stock}` : old !== r.stock ? `${r.size}: ${old} → ${r.stock}` : null;
  }).filter(Boolean);
  await audit(team, "ubah_stok", "merch_variants", merchId, changes.length ? changes.join(", ") : "Tidak ada perubahan stok");

  revalidatePath("/merch", "layout");
  revalidatePath(`/merch/${merchId}`);
  return { ok: true };
}
