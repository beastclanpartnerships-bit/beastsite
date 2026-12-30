import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Team = { supabase: Awaited<ReturnType<typeof createClient>>; userId: string; name: string };

export function adminDisplayName(user: { email?: string | null; user_metadata?: Record<string, unknown> }): string {
  const meta = user.user_metadata ?? {};
  const candidate = meta.name ?? meta.full_name ?? meta.username ?? user.email?.split("@")[0] ?? "Admin";
  return String(candidate).trim() || "Admin";
}

// Wajib dipanggil di setiap server action admin: cukup login via Supabase Auth.
export async function requireTeam(): Promise<Team> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  return { supabase, userId: user.id, name: adminDisplayName(user) };
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  const fwd = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim();
  return fwd || h.get("x-real-ip") || "unknown";
}

// Batas percobaan. Jika sistem rate limit belum dipasang, permintaan tetap diizinkan (tidak mengunci pengguna).
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("hit_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
    if (error) {
      console.error("[rate-limit]", error.message);
      return true;
    }
    return data !== false;
  } catch {
    return true;
  }
}

// Mencatat aktivitas admin. Catatan tidak bisa diubah atau dihapus dari panel.
export async function audit(team: Team, action: string, entity: string, entityId: string | null, summary: string) {
  try {
    const ip = await clientIp();
    await team.supabase.from("audit_logs").insert({
      actor_id: team.userId,
      actor_name: team.name,
      ip,
      action,
      entity,
      entity_id: entityId,
      summary: summary.slice(0, 500)
    });
  } catch (e) {
    console.error("[audit] gagal mencatat:", e);
  }
}
