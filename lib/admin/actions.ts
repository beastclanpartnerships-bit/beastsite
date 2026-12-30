"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getContentType, type ContentType } from "@/lib/admin/config";
import { formatFrom, uploadConverted } from "@/lib/admin/imageProcess";
import { resolveCover } from "@/lib/content/links";
import { isSafePublicUrl } from "@/lib/content/safeUrl";
import { requireTeam, audit, clientIp, rateLimit, adminDisplayName } from "@/lib/admin/guard";

export type FormState = { error?: string; ok?: boolean } | undefined;

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

// Login memakai email atau username + password langsung dari Supabase Auth (tanpa tabel team_members).
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const identifier = String(formData.get("username") ?? "").trim().toLowerCase().slice(0, 120);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const generic = { error: "Email/username atau password salah." };
  const isEmail = identifier.includes("@");
  if (isEmail) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) || password.length < 6) return generic;
  } else {
    if (!/^[a-z0-9._-]{3,50}$/.test(identifier) || password.length < 6) return generic;
  }

  const ip = await clientIp();
  if (!(await rateLimit(`login:${ip}`, 10, 900))) {
    return { error: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit." };
  }
  if (!(await rateLimit(`login-user:${identifier}`, 20, 900))) {
    return { error: "Terlalu banyak percobaan untuk akun ini. Coba lagi dalam 15 menit." };
  }

  const supabase = await createClient();
  let email = identifier;
  if (!isEmail) {
    const { data: resolved } = await supabase.rpc("resolve_username", { p_username: identifier });
    if (!resolved) return generic;
    email = String(resolved);
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return generic;

  const name = adminDisplayName(data.user);
  await audit(
    { supabase, userId: data.user.id, name },
    "login",
    "auth",
    data.user.id,
    `Login berhasil dari IP ${ip}`
  );
  redirect("/admin");
}

export async function logout() {
  const team = await requireTeam();
  await audit(team, "logout", "auth", team.userId, "Logout");
  await team.supabase.auth.signOut();
  redirect("/admin/login");
}

function parseTable(raw: string): string[][] | null {
  if (!raw.trim()) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Format tabel tidak valid.");
  }
  if (!Array.isArray(data) || !data.every((row) => Array.isArray(row) && row.every((c) => typeof c === "string"))) {
    throw new Error("Format tabel tidak valid.");
  }
  if (data.length > 60 || data.some((r) => (r as string[]).length > 20)) throw new Error("Tabel terlalu besar.");
  const rows = (data as string[][]).filter((row) => row.some((c) => c.trim() !== ""));
  return rows.length ? rows : null;
}

function parseValue(type: ContentType["fields"][number]["type"], raw: FormDataEntryValue | null) {
  if (type === "checkbox") return raw === "on";
  const value = raw == null ? "" : String(raw).trim();
  if (value === "") return null;
  if (type === "number") {
    const n = Number(value);
    if (!Number.isFinite(n)) throw new Error("Angka tidak valid.");
    return Math.trunc(n);
  }
  // Input datetime-local dianggap waktu Indonesia (WIB, UTC+7).
  if (type === "datetime") return `${value}:00+07:00`;
  return value.slice(0, 5000);
}

export async function saveItem(typeKey: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const type = getContentType(typeKey);
  if (!type) return { error: "Jenis konten tidak dikenal." };

  const team = await requireTeam();
  const { supabase } = team;
  const format = formatFrom(formData.get("image_format"));
  const payload: Record<string, unknown> = {};

  try {
    for (const field of type.fields) {
      if (field.type === "image") {
        const file = formData.get(field.name);
        if (file instanceof File && file.size > 0) {
          payload[field.name] = await uploadConverted(supabase, file, type.key, format);
        } else {
          const existing = formData.get(`${field.name}_current`);
          payload[field.name] = existing ? String(existing) : null;
        }
        continue;
      }
      if (field.type === "table") {
        payload[field.name] = parseTable(String(formData.get(field.name) ?? ""));
        continue;
      }
      const value = parseValue(field.type, formData.get(field.name));
      if (field.type === "url" && value && !isSafePublicUrl(String(value))) {
        return { error: `${field.label}: link tidak valid. Gunakan alamat https:// yang lengkap.` };
      }
      if (field.required && (value === null || value === "")) {
        return { error: `${field.label} wajib diisi.` };
      }
      payload[field.name] = value;
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }

  // Slug dan tanggal otomatis untuk artikel
  if (type.key === "articles") {
    const title = String(payload.title ?? "");
    payload.slug = slugify(String(payload.slug || title));
    if (!payload.slug) return { error: "Slug tidak valid." };
    if (payload.published && !payload.published_at) payload.published_at = new Date().toISOString().slice(0, 10);
    if (payload.tags) {
      payload.tags = String(payload.tags).split(",").map((t) => t.trim()).filter(Boolean).slice(0, 10).join(", ");
    }
    // Sampul kosong tapi ada link sumber: ambil gambar pratinjau dari link tersebut.
    if (!payload.cover_url && payload.source_url) {
      const cover = await resolveCover(String(payload.source_url));
      if (cover) payload.cover_url = cover;
    }
    if (payload.kind !== "notice") {
      payload.popup_from = null;
      payload.popup_until = null;
    }
  }

  // Validasi link Instagram: hanya postingan (/p/) atau Reels (/reel/) yang diterima.
  if (type.key === "instagram_posts") {
    const url = String(payload.post_url ?? "");
    const match = url.match(/^https?:\/\/(?:www\.)?instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)/);
    if (!match) {
      return { error: "Link Instagram tidak valid. Contoh: https://www.instagram.com/p/XXXXXXXX/" };
    }
    payload.post_url = `https://www.instagram.com/${match[1]}/${match[2]}/`;
    if (payload.sort_order == null) payload.sort_order = 0;
  }

  // Tabel diskon tidak punya kolom updated_at.
  if (type.key !== "discounts") payload.updated_at = new Date().toISOString();

  const query = id
    ? supabase.from(type.key).update(payload).eq("id", id)
    : supabase.from(type.key).insert(payload);
  const { error } = await query;
  if (error) return { error: `Gagal menyimpan: ${error.message}` };

  const title = String(payload.title ?? payload.name ?? payload.post_url ?? type.singular);
  await audit(team, id ? "ubah" : "tambah", type.key, id, `${id ? "Mengubah" : "Menambah"} ${type.singular}: ${title}`);

  revalidatePath("/", "layout");
  redirect(`/admin/${type.key}`);
}

export async function deleteItem(typeKey: string, id: string) {
  const type = getContentType(typeKey);
  if (!type) return;
  const team = await requireTeam();
  const { data: row } = await team.supabase.from(type.key).select("*").eq("id", id).maybeSingle();
  await team.supabase.from(type.key).delete().eq("id", id);
  const label = String((row as Record<string, unknown> | null)?.title ?? (row as Record<string, unknown> | null)?.name ?? id);
  await audit(team, "hapus", type.key, id, `Menghapus ${type.singular}: ${label}`);
  revalidatePath("/", "layout");
  redirect(`/admin/${type.key}`);
}

