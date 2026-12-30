"use server";

import { revalidatePath } from "next/cache";
import { requireTeam, audit } from "@/lib/admin/guard";
import { formatFrom, uploadConverted } from "@/lib/admin/imageProcess";

// Upload satu foto galeri. Dipanggil berulang dari browser untuk setiap file.
export async function addEventPhoto(eventId: string, formData: FormData) {
  const team = await requireTeam();
  const { supabase } = team;

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Berkas foto kosong." };

  let url: string;
  try {
    url = await uploadConverted(supabase, file, `events/${eventId}`, formatFrom(formData.get("image_format")));
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload gagal." };
  }

  const { count } = await supabase.from("event_photos").select("*", { count: "exact", head: true }).eq("event_id", eventId);
  const { error } = await supabase.from("event_photos").insert({ event_id: eventId, image_url: url, sort_order: (count ?? 0) + 1 });
  if (error) return { error: `Gagal menyimpan foto: ${error.message}` };

  await audit(team, "tambah_foto", "event_photos", eventId, `Menambah foto galeri (${url.split("/").pop()})`);
  revalidatePath(`/events/${eventId}`);
  return { ok: true };
}

export async function deleteEventPhoto(photoId: string, eventId: string) {
  const team = await requireTeam();
  await team.supabase.from("event_photos").delete().eq("id", photoId);
  await audit(team, "hapus_foto", "event_photos", photoId, `Menghapus foto dari galeri event ${eventId}`);
  revalidatePath(`/events/${eventId}`);
  revalidatePath(`/admin/foto-event/${eventId}`);
}
