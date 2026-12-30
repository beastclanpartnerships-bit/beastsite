"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidPhone, normalizePhone } from "@/lib/commerce/normalize";
import { clientIp, rateLimit } from "@/lib/admin/guard";

export type OrderPayload = {
  name: string;
  phone: string;
  method: "COD" | "Kirim Ekspedisi";
  address: string;
  notes: string;
  items: { merchId: string; name: string; size: string; qty: number; price: number }[];
  subtotal: number;
  discountLabel: string | null;
  discountAmount: number;
  total: number;
  waMessage: string;
};

export type TrackedOrder = {
  order_code: string;
  status: string;
  created_at: string;
  customer_name: string;
  method: string;
  items: { name: string; size: string; qty: number; price: number }[];
  subtotal: number;
  discount_label: string | null;
  discount_amount: number;
  total: number;
  admin_note: string | null;
};

const NAME_RE = /^[\p{L} .'-]{2,100}$/u;
const UUID_RE = /^[0-9a-f-]{36}$/i;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateOrderCode(): string {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  const yymmdd = wib.toISOString().slice(2, 10).replace(/-/g, "");
  let rand = "";
  for (let i = 0; i < 4; i++) {
    rand += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return `BC-${yymmdd}-${rand}`;
}

// Mencatat pesanan sebelum pembeli dialihkan ke WhatsApp. Stok TIDAK dikurangi di sini (baru saat admin menandai Selesai).
export async function recordOrder(p: OrderPayload): Promise<{ ok: boolean; orderCode?: string; error?: string }> {
  const name = p.name.trim();
  if (!NAME_RE.test(name)) return { ok: false, error: "Nama hanya boleh huruf, spasi, titik, atau tanda petik (2–100 karakter)." };
  if (!isValidPhone(p.phone)) return { ok: false, error: "Nomor WhatsApp tidak valid (contoh 081234567890)." };
  if (!Array.isArray(p.items) || !p.items.length || p.items.length > 30) return { ok: false, error: "Keranjang tidak valid." };
  if (p.items.some((i) => !UUID_RE.test(i.merchId) || !Number.isFinite(i.qty) || i.qty < 1 || i.qty > 100)) {
    return { ok: false, error: "Item keranjang tidak valid." };
  }

  const ip = await clientIp();
  if (!(await rateLimit(`order:${ip}`, 8, 900))) return { ok: false, error: "Terlalu banyak pesanan dari perangkat ini. Coba lagi nanti." };

  try {
    const supabase = await createClient();
    const orderCode = generateOrderCode();
    const waMessage = p.waMessage.replace("{{ORDER_CODE}}", orderCode).slice(0, 4000);
    const { error } = await supabase.from("orders").insert({
      order_code: orderCode,
      customer_name: name.slice(0, 100),
      phone: normalizePhone(p.phone),
      method: p.method === "Kirim Ekspedisi" ? "Kirim Ekspedisi" : "COD",
      address: p.address.trim().slice(0, 500) || null,
      notes: p.notes.trim().slice(0, 300) || null,
      items: p.items.map((i) => ({
        merch_id: i.merchId,
        name: String(i.name).slice(0, 120),
        size: String(i.size).slice(0, 10),
        qty: Math.max(1, Math.floor(i.qty)),
        price: Math.max(0, Math.floor(i.price))
      })),
      subtotal: Math.max(0, Math.floor(p.subtotal)),
      discount_label: p.discountLabel ? p.discountLabel.slice(0, 120) : null,
      discount_amount: Math.max(0, Math.floor(p.discountAmount)),
      total: Math.max(0, Math.floor(p.total)),
      wa_message: waMessage
    });
    if (error) {
      console.error("[pesanan] gagal disimpan:", error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true, orderCode };
  } catch (e) {
    console.error("[pesanan] error:", e);
    return { ok: false, error: "Pesanan belum tercatat, tetapi pesan tetap bisa dikirim." };
  }
}

// Pencarian status pesanan publik tanpa login menggunakan kode transaksi + 3 digit akhir nomor WA.
export async function lookupOrderStatus(
  orderCode: string,
  phoneLast3: string
): Promise<{ ok: boolean; order?: TrackedOrder; error?: string }> {
  const cleanCode = orderCode.trim().toUpperCase().slice(0, 30);
  const cleanLast3 = phoneLast3.replace(/\D/g, "").slice(-3);

  if (!cleanCode || cleanCode.length < 4) {
    return { ok: false, error: "Masukkan kode transaksi yang valid (contoh: BC-261230-XXXX)." };
  }
  if (!/^\d{3}$/.test(cleanLast3)) {
    return { ok: false, error: "Masukkan tepat 3 angka terakhir nomor WhatsApp yang digunakan saat checkout." };
  }

  const ip = await clientIp();
  if (!(await rateLimit(`track:${ip}`, 25, 600))) {
    return { ok: false, error: "Terlalu banyak pencarian. Coba lagi dalam beberapa menit." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("lookup_order_status", {
      p_order_code: cleanCode,
      p_phone_last3: cleanLast3
    });
    if (error) {
      console.error("[cek-pesanan] rpc error:", error.message);
      return { ok: false, error: "Gagal mengecek status pesanan. Coba lagi nanti." };
    }
    if (!data) {
      return { ok: false, error: "Pesanan tidak ditemukan. Periksa kembali kode transaksi dan 3 digit akhir nomor WhatsApp Anda." };
    }
    return { ok: true, order: data as TrackedOrder };
  } catch {
    return { ok: false, error: "Gagal mengecek status pesanan. Coba lagi nanti." };
  }
}

// Daftar tunggu: pembeli minta dikabari saat ukuran yang habis kembali tersedia.
export async function joinWaitlist(merchId: string, size: string, name: string, phone: string) {
  if (!UUID_RE.test(merchId)) return { ok: false, error: "Produk tidak valid." };
  if (!NAME_RE.test(name.trim())) return { ok: false, error: "Nama hanya boleh huruf dan spasi (2–100 karakter)." };
  if (!isValidPhone(phone)) return { ok: false, error: "Nomor WhatsApp tidak valid." };
  if (!/^[A-Za-z0-9 .\-]{1,10}$/.test(size)) return { ok: false, error: "Ukuran tidak valid." };

  const ip = await clientIp();
  if (!(await rateLimit(`waitlist:${ip}`, 5, 900))) return { ok: false, error: "Terlalu banyak pendaftaran. Coba lagi nanti." };

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("restock_waitlist").insert({
      merch_id: merchId,
      size,
      customer_name: name.trim(),
      phone: normalizePhone(phone)
    });
    if (error) return { ok: false, error: "Gagal mendaftar. Coba lagi nanti." };
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mendaftar. Coba lagi nanti." };
  }
}
