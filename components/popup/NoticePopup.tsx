"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { Notice } from "@/lib/content/notices";

const DISMISS_KEY = "beastclan-notice-hidden"; // "jangan tampilkan lagi" (localStorage, permanen)
const CLOSED_KEY = "beastclan-notice-closed"; // ditutup sementara (sessionStorage, sampai tab ditutup)
const EVENT = "beastclan:notice-change";

function subscribe(storage: "local" | "session") {
  return (cb: () => void) => {
    window.addEventListener(EVENT, cb);
    window.addEventListener("storage", cb);
    void storage;
    return () => {
      window.removeEventListener(EVENT, cb);
      window.removeEventListener("storage", cb);
    };
  };
}

function readList(key: string, storage: Storage) {
  try {
    return storage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function writeList(key: string, storage: Storage, ids: string[]) {
  try {
    storage.setItem(key, JSON.stringify(ids));
  } catch {
    // penyimpanan penuh atau diblokir: popup tetap bisa ditutup untuk halaman ini
  }
  window.dispatchEvent(new Event(EVENT));
}

function parse(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export default function NoticePopup({ notices }: { notices: Notice[] }) {
  const pathname = usePathname();
  const hiddenRaw = useSyncExternalStore(subscribe("local"), () => readList(DISMISS_KEY, localStorage), () => "[]");
  const closedRaw = useSyncExternalStore(subscribe("session"), () => readList(CLOSED_KEY, sessionStorage), () => "[]");
  const [dontShow, setDontShow] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const hidden = parse(hiddenRaw);
  const closed = parse(closedRaw);
  const current = notices.find((n) => !hidden.includes(n.id) && !closed.includes(n.id)) ?? null;
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (!current) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  function close() {
    if (!current) return;
    if (dontShow) {
      writeList(DISMISS_KEY, localStorage, [...hidden, current.id]);
    }
    writeList(CLOSED_KEY, sessionStorage, [...closed, current.id]);
    setDontShow(false);
  }

  if (isAdmin || !current) return null;

  const text = (current.excerpt || current.body || "").slice(0, 420);
  const dateLabel = current.popup_from ? new Date(current.popup_from).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <div className="np-overlay" onClick={close}>
      <div key={current.id} className="np-card" role="dialog" aria-modal="true" aria-labelledby="np-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="np-x" onClick={close} aria-label="Tutup pemberitahuan">
          <span className="np-x-bar" />
          <span className="np-x-bar np-x-bar-2" />
        </button>

        {current.cover_url && <div className="np-cover" style={{ backgroundImage: `url('${current.cover_url}')` }} />}

        <div className="np-body">
          <span className="np-tag">PEMBERITAHUAN ✳{dateLabel ? ` · ${dateLabel}` : ""}</span>
          <h2 id="np-title">{current.title}</h2>
          {text && <p className="np-text">{text}{text.length >= 420 ? "…" : ""}</p>}
          <div className="np-actions">
            <Link className="pub-btn" href={`/news/${current.slug}`} onClick={close}>BACA SELENGKAPNYA →</Link>
          </div>
        </div>

        <label className="np-check">
          <input type="checkbox" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />
          <span>Jangan tampilkan lagi</span>
        </label>
      </div>
    </div>
  );
}
