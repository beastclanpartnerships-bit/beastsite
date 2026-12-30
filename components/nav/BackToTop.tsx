"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      if (y <= 120) {
        setVisible(false);
      } else if (y < lastY.current - 4) {
        // Muncul saat pengguna menggulir sedikit ke atas.
        setVisible(true);
      } else if (y > lastY.current + 4) {
        // Menghilang saat pengguna menggulir ke bawah.
        setVisible(false);
      }
      lastY.current = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tidak ditampilkan di panel admin.
  if (pathname?.startsWith("/admin")) return null;

  const aboveCart = pathname?.startsWith("/merch");

  return (
    <button
      type="button"
      className={`back-to-top${visible ? " is-visible" : ""}${aboveCart ? " is-above-cart" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 56 64" width="52" height="58" aria-hidden="true" className="back-to-top-svg">
        {/* Bentuk panah geometris unik mengarah ke atas */}
        <path
          d="M28 3 L53 27 L41 27 L41 59 L28 51 L15 59 L15 27 L3 27 Z"
          className="btt-shape"
        />
        <path
          d="M28 15 L37 25 M28 15 L19 25 M28 15 L28 43"
          className="btt-arrow"
        />
      </svg>
    </button>
  );
}

