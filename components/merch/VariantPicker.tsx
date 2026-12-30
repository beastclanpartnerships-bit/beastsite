"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart/store";
import { joinWaitlist } from "@/lib/commerce/records";
import { OPEN_CART_EVENT } from "@/components/merch/MerchCart";
import { useDraft } from "@/lib/hooks/useDraft";

type Variant = { size: string; stock: number };
type Props = { merchId: string; name: string; price: number; image: string | null; variants: Variant[] };

export default function VariantPicker({ merchId, name, price, image, variants }: Props) {
  const firstAvailable = variants.find((v) => v.stock > 0)?.size ?? variants[0]?.size ?? null;
  const [size, setSize] = useState<string | null>(firstAvailable);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const chosen = variants.find((v) => v.size === size) ?? null;
  const max = chosen?.stock ?? 0;

  const wl = useDraft<{ name: string; phone: string }>(`beastclan-waitlist:${merchId}`, { name: "", phone: "" });
  const [wlState, setWlState] = useState<{ ok?: boolean; error?: string } | null>(null);
  const [wlBusy, setWlBusy] = useState(false);

  async function submitWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!chosen) return;
    setWlBusy(true);
    const res = await joinWaitlist(merchId, chosen.size, wl.value.name, wl.value.phone);
    setWlBusy(false);
    setWlState(res);
    if (res.ok) wl.clear();
  }

  function add() {
    if (!chosen || max === 0) return;
    addToCart({ merchId, name, size: chosen.size, price, stock: chosen.stock, image }, Math.min(qty, max));
    setMessage(`${name} ukuran ${chosen.size} ditambahkan ke keranjang.`);
    window.dispatchEvent(new Event(OPEN_CART_EVENT));
  }

  return (
    <div className="picker">
      <div className="picker-label">PILIH UKURAN</div>
      <div className="size-grid" role="radiogroup" aria-label="Pilih ukuran">
        {variants.map((v) => {
          const out = v.stock === 0;
          return (
            <button
              key={v.size}
              role="radio"
              aria-checked={size === v.size}
              className={`size-btn ${size === v.size ? "is-on" : ""} ${out ? "is-out" : ""}`}
              onClick={() => { setSize(v.size); setQty(1); setMessage(null); setWlState(null); }}
            >
              <strong>{v.size}</strong>
              <small>{out ? "Habis" : `Sisa ${v.stock}`}</small>
            </button>
          );
        })}
      </div>

      {chosen && max === 0 ? (
        <div className="waitlist">
          <p className="waitlist-title">Ukuran {chosen.size} sedang habis.</p>
          {wlState?.ok ? (
            <p className="picker-msg" role="status">Terdaftar. Kami kabari lewat WhatsApp saat ukuran {chosen.size} tersedia lagi.</p>
          ) : (
            <form onSubmit={submitWaitlist} className="waitlist-form">
              <p className="waitlist-hint">Isi data di bawah untuk diberi tahu saat stok kembali.</p>
              <input
                value={wl.value.name}
                onChange={(e) => wl.setValue({ ...wl.value, name: e.target.value.replace(/[^\p{L} .'-]/gu, "").slice(0, 100) })}
                placeholder="Nama"
                aria-label="Nama"
                required
                minLength={2}
                maxLength={100}
              />
              <input
                value={wl.value.phone}
                onChange={(e) => wl.setValue({ ...wl.value, phone: e.target.value.replace(/\D/g, "").slice(0, 15) })}
                placeholder="No. WhatsApp (hanya angka)"
                aria-label="No. WhatsApp"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                maxLength={15}
              />
              {wlState?.error && <p className="code-msg is-bad" role="alert">{wlState.error}</p>}
              <button type="submit" className="pub-btn wide" disabled={wlBusy}>{wlBusy ? "MENDAFTAR..." : "BERITAHU SAYA SAAT TERSEDIA"}</button>
            </form>
          )}
        </div>
      ) : (
        <div className="buy-row">
          <div className="qty qty-inline" aria-label="Jumlah">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || !chosen} aria-label="Kurangi jumlah">−</button>
            <span aria-live="polite">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max || max === 0} aria-label="Tambah jumlah">+</button>
          </div>
          <button className="pub-btn buy-btn" onClick={add} disabled={!chosen || max === 0}>
            {!chosen ? "PILIH UKURAN" : "TAMBAH KE KERANJANG"}
          </button>
        </div>
      )}
      {message && <p className="picker-msg" role="status">{message}</p>}
      <p className="fine">Stok ditampilkan sesuai data terakhir. Admin mengonfirmasi ketersediaan saat pesanan masuk.</p>
    </div>
  );
}
