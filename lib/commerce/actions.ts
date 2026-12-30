"use server";

import { createClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/admin/guard";

export type CodeResult = { valid: boolean; message?: string; name?: string; code?: string; amount?: number; kind?: "percent" | "fixed"; value?: number };
export type AutoPromo = { name: string; kind: "percent" | "fixed"; value: number; min_subtotal: number } | null;

// Validasi kode redeem di server. Daftar kode tidak pernah dikirim ke browser.
export async function redeemCode(code: string, subtotal: number): Promise<CodeResult> {
  const trimmed = code.trim().slice(0, 40);
  if (!trimmed) return { valid: false, message: "Masukkan kode terlebih dahulu." };
  const ip = await clientIp();
  if (!(await rateLimit(`redeem:${ip}`, 20, 600))) return { valid: false, message: "Terlalu banyak percobaan kode. Coba lagi dalam 10 menit." };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("redeem_code", { p_code: trimmed, p_subtotal: Math.round(subtotal) });
    if (error) return { valid: false, message: "Kode belum bisa dicek. Coba lagi nanti." };
    return data as CodeResult;
  } catch {
    return { valid: false, message: "Kode belum bisa dicek. Coba lagi nanti." };
  }
}

export async function getAutoPromo(): Promise<AutoPromo> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.rpc("active_promo");
    return (data as AutoPromo) ?? null;
  } catch {
    return null;
  }
}
