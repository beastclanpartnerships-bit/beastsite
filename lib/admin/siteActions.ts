"use server";

import { revalidatePath } from "next/cache";
import { requireTeam, audit } from "@/lib/admin/guard";
import type { FormState } from "@/lib/admin/actions";
import { formatFrom, uploadConverted } from "@/lib/admin/imageProcess";

const SITE_IMAGE_KEYS = ["hero_image", "manifesto_image"] as const;

// Menyimpan foto hero dan manifesto. Jika file baru dipilih, file diupload dan URL-nya disimpan.
// Jika checkbox "kembalikan ke default" dicentang, pengaturan dihapus dan website memakai foto bawaan.
export async function saveSiteImages(_prev: FormState, formData: FormData): Promise<FormState> {
  const team = await requireTeam();
  const supabase = team.supabase;
  const changed: string[] = [];

  try {
    for (const key of SITE_IMAGE_KEYS) {
      const reset = formData.get(`${key}_reset`) === "on";
      const file = formData.get(key);

      if (reset) {
        const { error } = await supabase.from("site_settings").delete().eq("key", key);
        if (error) throw new Error(error.message);
        changed.push(`${key} dikembalikan ke bawaan`);
        continue;
      }

      if (file instanceof File && file.size > 0) {
        const url = await uploadConverted(supabase, file, "site", formatFrom(formData.get("image_format")));
        const { error } = await supabase
          .from("site_settings")
          .upsert({ key, value: url, updated_at: new Date().toISOString() });
        if (error) throw new Error(error.message);
        changed.push(`${key} diganti`);
      }
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }

  if (changed.length) await audit(team, "ubah_foto_beranda", "site_settings", null, changed.join(", "));
  revalidatePath("/", "layout");
  return { ok: true };
}

// Nomor WhatsApp admin untuk menerima pesanan merch (format 62xxxxxxxxxx).
export async function saveWhatsapp(_prev: FormState, formData: FormData): Promise<FormState> {
  const team = await requireTeam();
  const supabase = team.supabase;
  const digits = String(formData.get("whatsapp_number") ?? "").replace(/\D/g, "");
  if (!/^62\d{8,13}$/.test(digits)) return { error: "Nomor harus diawali 62, contoh 6289514540730." };
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "whatsapp_number", value: digits, updated_at: new Date().toISOString() });
  if (error) return { error: `Gagal menyimpan: ${error.message}` };
  await audit(team, "ubah_nomor_wa", "site_settings", "whatsapp_number", `Nomor WhatsApp pesanan diubah ke ${digits}`);
  revalidatePath("/merch", "layout");
  return { ok: true };
}
