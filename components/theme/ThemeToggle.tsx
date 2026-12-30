"use client";

import { Moon, Sun } from "lucide-react";

// Ikon ditentukan lewat CSS (html[data-theme]), jadi tidak ada perbedaan render server dan klien.
export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("beastclan-theme", next);
    } catch {
      // penyimpanan tidak tersedia: tema tetap berlaku untuk halaman ini
    }
  }
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Ganti tema terang / gelap" title="Ganti tema">
      <span className="ico ico-sun"><Sun size={16} /></span>
      <span className="ico ico-moon"><Moon size={16} /></span>
    </button>
  );
}
