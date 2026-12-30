import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import GalleryUploader from "@/components/admin/GalleryUploader";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteEventPhoto } from "@/lib/admin/galleryActions";

export const dynamic = "force-dynamic";

export default async function FotoEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("id, title, published").eq("id", id).maybeSingle();
  if (!event) notFound();
  const { data: photos } = await supabase
    .from("event_photos").select("id, image_url, caption, sort_order").eq("event_id", id).order("sort_order", { ascending: true });

  return (
    <>
      <Link href="/admin/events" className="admin-back">← KEMBALI KE EVENT</Link>
      <h1 className="admin-title">GALERI: {event.title}</h1>
      <p className="admin-muted">
        {event.published ? "Event tayang. Galeri akan tampil di halaman event." : "Event belum tayang, galeri belum terlihat publik."}
        {" "}Foto akan dikecilkan otomatis sebelum diupload.
      </p>

      <GalleryUploader eventId={id} />

      {!photos?.length ? (
        <p className="admin-muted" style={{ marginTop: 24 }}>Belum ada foto di galeri ini.</p>
      ) : (
        <div className="gallery-admin">
          {photos.map((p) => (
            <figure key={p.id} className="gallery-admin-item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image_url} alt="" loading="lazy" />
              <figcaption>
                <DeleteButton label="foto ini" action={deleteEventPhoto.bind(null, p.id, id)} />
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
