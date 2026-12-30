"use client";

import { useCallback, useEffect, useState } from "react";

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

// Menyimpan isi form di browser agar tidak hilang saat form ditutup atau halaman dimuat ulang.
// Draf dihapus lewat clear() setelah form berhasil dikirim.
export function useDraft<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const d = JSON.parse(raw) as { t: number; v: Partial<T> };
        if (d && Date.now() - d.t < MAX_AGE_MS && d.v) {
          const restored = { ...initial, ...d.v };
          queueMicrotask(() => setValue(restored));
        }
      }
    } catch {
      // draf rusak: abaikan
    }
    queueMicrotask(() => setReady(true));
    // initial hanya untuk nilai awal; draf dibaca sekali per key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value }));
    } catch {
      // penyimpanan penuh: lewati
    }
  }, [key, value, ready]);

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch {
      // abaikan
    }
  }, [key]);

  return { value, setValue, clear, ready };
}
