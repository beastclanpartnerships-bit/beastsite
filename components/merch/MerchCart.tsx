"use client";

import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, X, Minus, Plus, Trash2, Tag } from "lucide-react";
import { useCart } from "@/lib/cart/useCart";
import { clearCart, removeItem, updateQty } from "@/lib/cart/store";
import { useDraft } from "@/lib/hooks/useDraft";
import { autoAmount, pickDiscount, rupiah, subtotalOf, type Discount } from "@/lib/commerce/money";
import { buildOrderMessage, whatsappUrl, type OrderForm } from "@/lib/commerce/whatsapp";
import { recordOrder } from "@/lib/commerce/records";
import { redeemCode, type AutoPromo, type CodeResult } from "@/lib/commerce/actions";

type Props = { autoPromo: AutoPromo; whatsappNumber: string };

export const OPEN_CART_EVENT = "beastclan:open-cart";

export default function MerchCart({ autoPromo, whatsappNumber }: Props) {
  const items = useCart();
  const [open, setOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [applied, setApplied] = useState<string | null>(null);
  const [codeResult, setCodeResult] = useState<CodeResult | null>(null);
  const [checking, setChecking] = useState(false);
  const checkoutDraft = useDraft<OrderForm>("beastclan-checkout", { name: "", phone: "", method: "COD", address: "", notes: "" });
  const form = checkoutDraft.value;
  const setForm = checkoutDraft.setValue;
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [orderStatus, setOrderStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const subtotal = useMemo(() => subtotalOf(items), [items]);
  const count = items.reduce((s, i) => s + i.qty, 0);

  // Buka keranjang dari tombol lain (misalnya setelah menambah produk).
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_CART_EVENT, handler);
    return () => window.removeEventListener(OPEN_CART_EVENT, handler);
  }, []);

  // Kode yang sudah dipakai dicek ulang setiap subtotal berubah (karena ada syarat minimal belanja).
  useEffect(() => {
    if (!applied) return;
    let cancelled = false;
    redeemCode(applied, subtotal).then((res) => {
      if (cancelled) return;
      setCodeResult(res);
      setChecking(false);
      if (!res.valid) setApplied(null);
    });
    return () => {
      cancelled = true;
    };
  }, [applied, subtotal]);

  async function applyCode() {
    setChecking(true);
    const res = await redeemCode(codeInput, subtotal);
    setChecking(false);
    setCodeResult(res);
    if (res.valid && res.code) {
      setApplied(res.code);
      setCodeInput("");
    } else {
      setApplied(null);
    }
  }

  const discount: Discount | null = pickDiscount(subtotal, applied && codeResult?.valid ? codeResult : null, autoPromo);
  const total = Math.max(0, subtotal - (discount?.amount ?? 0));

  async function submitOrder() {
    if (!items.length || sending) return;
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError("Nama dan nomor WhatsApp wajib diisi.");
      return;
    }
    if (form.method === "Kirim Ekspedisi" && !form.address.trim()) {
      setFormError("Isi alamat lengkap untuk pengiriman ekspedisi.");
      return;
    }
    setFormError(null);
    setOrderStatus(null);
    const draftMessage = buildOrderMessage(items, subtotal, discount, form, "{{ORDER_CODE}}");
    // Buka tab kosong dulu (agar tidak diblokir pop-up), lalu arahkan ke WhatsApp setelah pesanan tercatat.
    const win = window.open("about:blank", "_blank");
    setSending(true);
    const res = await recordOrder({
      name: form.name,
      phone: form.phone,
      method: form.method,
      address: form.address,
      notes: form.notes,
      items: items.map((i) => ({ merchId: i.merchId, name: i.name, size: i.size, qty: i.qty, price: i.price })),
      subtotal,
      discountLabel: discount?.label ?? null,
      discountAmount: discount?.amount ?? 0,
      total,
      waMessage: draftMessage
    });
    setSending(false);
    if (res.ok) checkoutDraft.clear();
    const finalMessage = buildOrderMessage(items, subtotal, discount, form, res.orderCode);
    setOrderStatus(
      res.ok
        ? {
            ok: true,
            text: `Pesanan tercatat (${res.orderCode}). Simpan kode transaksi ini untuk cek status pesanan. Lanjutkan kirim pesan di WhatsApp.`
          }
        : { ok: false, text: `Pesanan belum tercatat di sistem (${res.error}). Tetap kirim pesan di WhatsApp, admin tetap akan menerimanya.` }
    );
    const url = whatsappUrl(whatsappNumber, finalMessage);
    if (win) win.location.href = url;
    else window.location.assign(url);
  }

  return (
    <>
      <button className="cart-fab" onClick={() => setOpen(true)} aria-label={`Buka keranjang, ${count} item`}>
        <ShoppingBag size={20} />
        <span>KERANJANG</span>
        {count > 0 && <b className="cart-count">{count}</b>}
      </button>

      {open && (
        <div className="cart-overlay" onClick={() => setOpen(false)} role="presentation">
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Keranjang belanja" onClick={(e) => e.stopPropagation()}>
            <header className="cart-head">
              <h2>KERANJANG <span>({count})</span></h2>
              <button className="cart-close" onClick={() => setOpen(false)} aria-label="Tutup keranjang"><X size={20} /></button>
            </header>

            {autoPromo && (
              <div className="promo-banner"><Tag size={16} /> {autoPromo.name}: {autoPromo.kind === "percent" ? `diskon ${autoPromo.value}%` : `potongan ${rupiah(autoPromo.value)}`}{autoPromo.min_subtotal > 0 ? ` (min. belanja ${rupiah(autoPromo.min_subtotal)})` : ""}</div>
            )}

            {!items.length ? (
              <p className="cart-empty">Keranjang masih kosong. Pilih produk dan ukuran dulu ya.</p>
            ) : (
              <ul className="cart-items">
                {items.map((i) => (
                  <li key={i.key} className="cart-item">
                    <div className="cart-thumb" style={{ backgroundImage: i.image ? `url('${i.image}')` : undefined }} />
                    <div className="cart-info">
                      <strong>{i.name}</strong>
                      <span>Ukuran {i.size} · {rupiah(i.price)}</span>
                      <div className="qty">
                        <button onClick={() => updateQty(i.key, i.qty - 1)} aria-label="Kurangi jumlah"><Minus size={14} /></button>
                        <span>{i.qty}</span>
                        <button onClick={() => updateQty(i.key, i.qty + 1)} disabled={i.qty >= i.stock} aria-label="Tambah jumlah"><Plus size={14} /></button>
                        <small>maks {i.stock}</small>
                      </div>
                    </div>
                    <div className="cart-line">
                      <strong>{rupiah(i.price * i.qty)}</strong>
                      <button onClick={() => removeItem(i.key)} aria-label={`Hapus ${i.name}`}><Trash2 size={15} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {items.length > 0 && (
              <>
                <div className="code-box">
                  <label htmlFor="redeem">Kode redeem</label>
                  <div className="code-row">
                    <input id="redeem" value={codeInput} onChange={(e) => setCodeInput(e.target.value.toUpperCase())} placeholder="Masukkan kode" maxLength={30} />
                    <button onClick={applyCode} disabled={checking || !codeInput.trim()}>{checking ? "..." : "PAKAI"}</button>
                  </div>
                  {codeResult && !codeResult.valid && <p className="code-msg is-bad">{codeResult.message}</p>}
                  {applied && codeResult?.valid && (
                    <div className="voucher-ok" role="status">
                      <strong>🎟 VOUCHER AKTIF: {codeResult.name}</strong>
                      <span>
                        Kode <b>{applied}</b> · potongan {codeResult.kind === "percent" ? `${codeResult.value}%` : rupiah(codeResult.value ?? 0)} ={" "}
                        <b>-{rupiah(codeResult.amount ?? 0)}</b>
                      </span>
                      {discount?.source === "auto" && (
                        <em>Promo otomatis &quot;{discount.label}&quot; lebih besar, jadi promo itu yang dipakai untuk pesanan ini.</em>
                      )}
                      <button type="button" onClick={() => { setApplied(null); setCodeResult(null); }}>Lepas voucher</button>
                    </div>
                  )}
                </div>

                <dl className="totals">
                  <div><dt>Subtotal</dt><dd>{rupiah(subtotal)}</dd></div>
                  {discount && <div className="is-disc"><dt>Diskon · {discount.label}</dt><dd>-{rupiah(discount.amount)}</dd></div>}
                  {!discount && autoAmount(subtotal, autoPromo) === 0 && autoPromo && subtotal < autoPromo.min_subtotal && (
                    <p className="fine">Tambah belanja hingga {rupiah(autoPromo.min_subtotal)} untuk mendapat promo {autoPromo.name}.</p>
                  )}
                  <div className="is-total"><dt>Total sementara</dt><dd>{rupiah(total)}</dd></div>
                </dl>
                <p className="fine">Total final (termasuk ongkir) dikonfirmasi admin di WhatsApp.</p>

                <div className="order-form">
                  <h3>DATA PEMESAN</h3>
                  <label>Nama lengkap *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.replace(/[^\p{L} .'-]/gu, "").slice(0, 100) })} autoComplete="name" maxLength={100} /></label>
                  <label>No. WhatsApp * <small className="field-hint">hanya angka</small><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 15) })} inputMode="numeric" pattern="[0-9]*" autoComplete="tel" placeholder="08xxxxxxxxxx" maxLength={15} /></label>
                  <fieldset>
                    <legend>Metode pengambilan</legend>
                    <label className="radio"><input type="radio" name="method" checked={form.method === "COD"} onChange={() => setForm({ ...form, method: "COD" })} /> COD (ambil langsung)</label>
                    <label className="radio"><input type="radio" name="method" checked={form.method === "Kirim Ekspedisi"} onChange={() => setForm({ ...form, method: "Kirim Ekspedisi" })} /> Kirim ekspedisi</label>
                  </fieldset>
                  {form.method === "Kirim Ekspedisi" && (
                    <label>Alamat lengkap *<textarea rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
                  )}
                  <label>Catatan (opsional)<input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Contoh: tulis nama di belakang" /></label>
                  {formError && <p className="code-msg is-bad" role="alert">{formError}</p>}
                </div>

                <button className="wa-btn" onClick={submitOrder} disabled={sending}>{sending ? "MENCATAT PESANAN..." : "KIRIM PESANAN VIA WHATSAPP ↗"}</button>
                {orderStatus && <p className={`order-status-msg ${orderStatus.ok ? "is-ok" : "is-bad"}`} role="status">{orderStatus.text}</p>}
                <button className="cart-clear" onClick={() => clearCart()}>Kosongkan keranjang</button>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
