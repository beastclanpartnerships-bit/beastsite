import sharp from "sharp";
import type { createClient } from "@/lib/supabase/server";

export type ImageFormat = "avif" | "webp";

export function formatFrom(value: FormDataEntryValue | null): ImageFormat {
  return value === "webp" ? "webp" : "avif";
}

// Konversi ke AVIF (paling kecil) atau WebP (paling kompatibel). Lebar dibatasi 2000px agar ringan.
// Mendukung JPG, PNG, WebP, dan HEIC/HEIF dari kamera HP.
export async function convertImage(input: Buffer, format: ImageFormat, maxWidth = 2000) {
  const base = sharp(input, { failOn: "none" }).rotate().resize({ width: maxWidth, withoutEnlargement: true });
  return format === "avif"
    ? base.avif({ quality: 55, effort: 4 }).toBuffer()
    : base.webp({ quality: 82 }).toBuffer();
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Konversi lalu upload ke bucket "media". Mengembalikan URL publik.
export async function uploadConverted(supabase: Supabase, file: File, folder: string, format: ImageFormat) {
  let bytes: Buffer;
  try {
    bytes = await convertImage(Buffer.from(await file.arrayBuffer()), format);
  } catch {
    throw new Error("Format gambar tidak bisa diproses. Gunakan JPG, PNG, WebP, atau HEIC.");
  }
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${format}`;
  const { error } = await supabase.storage.from("media").upload(path, bytes, {
    cacheControl: "31536000",
    contentType: format === "avif" ? "image/avif" : "image/webp"
  });
  if (error) throw new Error(`Upload gagal: ${error.message}`);
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}
