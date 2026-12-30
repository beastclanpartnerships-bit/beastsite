"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/admin/compressImage";
import { addEventPhoto } from "@/lib/admin/galleryActions";

// Upload banyak foto sekaligus. Setiap foto dikecilkan lalu dikirim satu per satu.
export default function GalleryUploader({ eventId }: { eventId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.currentTarget.files ?? []);
    if (!files.length) return;
    setError(null);
    setProgress({ done: 0, total: files.length });
    let failed = 0;
    for (let i = 0; i < files.length; i++) {
      try {
        const small = await compressImage(files[i]);
        const fd = new FormData();
        fd.append("photo", small);
        const res = await addEventPhoto(eventId, fd);
        if (res?.error) { failed++; setError(res.error); }
      } catch {
        failed++;
      }
      setProgress({ done: i + 1, total: files.length });
    }
    if (inputRef.current) inputRef.current.value = "";
    setProgress(null);
    if (failed) setError((prev) => prev ?? `${failed} foto gagal diupload.`);
    router.refresh();
  }

  return (
    <div className="uploader">
      <label className="admin-btn uploader-btn">
        + PILIH FOTO (BISA BANYAK)
        <input ref={inputRef} type="file" accept="image/*" multiple onChange={onFiles} disabled={!!progress} />
      </label>
      {progress && <p className="admin-muted" role="status">Mengupload {progress.done} / {progress.total} foto...</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
    </div>
  );
}
