"use client";

import { useEffect, useState, useCallback } from "react";
import { ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";

export type Photo = { id: string; image_url: string; caption: string | null };

// Grid foto dengan efek 3D berbasis CSS: kartu melayang pelan dan miring mengikuti kursor (hanya perangkat dengan mouse).
// Klik foto untuk lightbox, klik lagi di lightbox untuk zoom, panah keyboard untuk pindah foto.
export default function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const isOpen = index !== null;

  const close = useCallback(() => { setIndex(null); setZoomed(false); }, []);
  const go = useCallback((d: number) => {
    setIndex((i) => (i === null ? null : (i + d + photos.length) % photos.length));
    setZoomed(false);
  }, [photos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close, go]);

  // Efek tilt hanya untuk mouse; sentuhan tidak memakai efek ini.
  function tilt(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
  }
  function untilt(e: React.PointerEvent<HTMLButtonElement>) {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  }

  if (!photos.length) return null;
  const current = index !== null ? photos[index] : null;

  return (
    <>
      <div className="masonry">
        {photos.map((p, i) => (
          <button
            key={p.id}
            className="masonry-item"
            style={{ "--d": `${(i % 6) * 0.7}s` } as React.CSSProperties}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            onClick={() => setIndex(i)}
            aria-label={`Buka foto ${i + 1}${p.caption ? `: ${p.caption}` : ""}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image_url} alt={p.caption ?? ""} loading="lazy" />
            <span className="masonry-zoom"><ZoomIn size={18} /></span>
          </button>
        ))}
      </div>

      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Pratinjau foto" onClick={close}>
          <button className="lb-close" onClick={close} aria-label="Tutup"><X size={22} /></button>
          <button className="lb-nav lb-prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Foto sebelumnya"><ChevronLeft size={28} /></button>
          <div className={`lb-stage ${zoomed ? "is-zoomed" : ""}`} onClick={(e) => { e.stopPropagation(); setZoomed((z) => !z); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.image_url} alt={current.caption ?? ""} />
          </div>
          <button className="lb-nav lb-next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Foto berikutnya"><ChevronRight size={28} /></button>
          <div className="lb-foot" onClick={(e) => e.stopPropagation()}>
            <span>{current.caption ?? ""}</span>
            <span>{(index ?? 0) + 1} / {photos.length} · klik foto untuk zoom</span>
          </div>
        </div>
      )}
    </>
  );
}
