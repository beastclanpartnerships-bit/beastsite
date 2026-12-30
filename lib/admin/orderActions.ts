"use server";

import { revalidatePath } from "next/cache";
import { requireTeam, audit } from "@/lib/admin/guard";

const STATUSES = ["baru", "diproses", "dibayar", "dikirim", "selesai", "batal"] as const;
type Item = { name: string; size: string; qty: number; merch_id?: string };

// Status "selesai" otomatis mengurangi stok sesuai item pesanan.
// Jika status diubah dari "selesai" ke status lain, stok dikembalikan. Penanda stock_applied mencegah pengurangan ganda.
export async function updateOrderStatus(id: string, formData: FormData) {
  const team = await requireTeam();
  const status = String(formData.get("status") ?? "");
  if (!(STATUSES as readonly string[]).includes(status)) return;
  const note = String(formData.get("admin_note") ?? "").trim().slice(0, 300) || null;

  const { data: order } = await team.supabase
    .from("orders")
    .select("id, status, stock_applied, items, customer_name")
    .eq("id", id)
    .maybeSingle();
  if (!order) return;

  const items = (order.items as Item[]) ?? [];
  let applied = Boolean(order.stock_applied);
  const log: string[] = [];

  if (status === "selesai" && !applied) {
    for (const it of items) {
      if (!it.merch_id) {
        log.push(`${it.name} (${it.size}) tidak punya ID produk, stok tidak diubah`);
        continue;
      }
      const { error } = await team.supabase.rpc("bump_stock", { p_merch: it.merch_id, p_size: it.size, p_delta: -Math.abs(Number(it.qty)) });
      log.push(error ? `${it.name} (${it.size}) gagal: ${error.message}` : `${it.name} (${it.size}) -${it.qty}`);
    }
    applied = true;
  } else if (status !== "selesai" && applied) {
    for (const it of items) {
      if (!it.merch_id) continue;
      const { error } = await team.supabase.rpc("bump_stock", { p_merch: it.merch_id, p_size: it.size, p_delta: Math.abs(Number(it.qty)) });
      log.push(error ? `${it.name} (${it.size}) gagal kembalikan: ${error.message}` : `${it.name} (${it.size}) +${it.qty}`);
    }
    applied = false;
  }

  const { error } = await team.supabase
    .from("orders")
    .update({ status, admin_note: note, stock_applied: applied })
    .eq("id", id);
  if (error) return;

  await audit(
    team,
    "ubah_status_pesanan",
    "orders",
    id,
    `${order.customer_name}: ${order.status} → ${status}${log.length ? ` · stok: ${log.join(", ")}` : ""}`
  );
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin/stok");
}

export async function markWaitlistNotified(id: string, merchId: string) {
  const team = await requireTeam();
  const { error } = await team.supabase.from("restock_waitlist").update({ notified_at: new Date().toISOString() }).eq("id", id);
  if (error) return;
  await audit(team, "daftar_tunggu_dikabari", "restock_waitlist", id, `Daftar tunggu ditandai sudah dikabari (produk ${merchId})`);
  revalidatePath(`/admin/stok/${merchId}`);
}
