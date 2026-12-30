"use client";

import { useState } from "react";
import { Search, Package, CheckCircle2, Clock, Truck, CreditCard, XCircle } from "lucide-react";
import { lookupOrderStatus, type TrackedOrder } from "@/lib/commerce/records";
import { rupiah } from "@/lib/commerce/money";

const STATUS_META: Record<string, { label: string; desc: string }> = {
  baru: { label: "BARU", desc: "Pesanan tercatat. Silakan selesaikan konfirmasi dengan admin via WhatsApp." },
  diproses: { label: "DIPROSES", desc: "Pesanan sedang dikonfirmasi atau disiapkan oleh tim kami." },
  dibayar: { label: "SUDAH DIBAYAR", desc: "Pembayaran telah diterima. Barang sedang disiapkan untuk pengiriman/pengambilan." },
  dikirim: { label: "DIKIRIM", desc: "Pesanan sedang dalam perjalanan menuju alamat tujuan." },
  selesai: { label: "SELESAI", desc: "Pesanan telah selesai. Terima kasih sudah mendukung BEASTCLAN!" },
  batal: { label: "DIBATALKAN", desc: "Pesanan ini dibatalkan." }
};

const STEPS = ["baru", "diproses", "dibayar", "dikirim", "selesai"] as const;

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "diproses":
      return <Package size={18} />;
    case "dibayar":
      return <CreditCard size={18} />;
    case "dikirim":
      return <Truck size={18} />;
    case "selesai":
      return <CheckCircle2 size={18} />;
    case "batal":
      return <XCircle size={18} />;
    default:
      return <Clock size={18} />;
  }
}

function fmtWib(iso: string) {
  return new Date(new Date(iso).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ") + " WIB";
}

export default function OrderTracker({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const [last3, setLast3] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    const res = await lookupOrderStatus(code, last3);
    setBusy(false);
    if (!res.ok || !res.order) {
      setOrder(null);
      setError(res.error ?? "Pesanan tidak ditemukan.");
      return;
    }
    setOrder(res.order);
  }

  const meta = order ? (STATUS_META[order.status] ?? { label: order.status.toUpperCase(), desc: "" }) : null;
  const activeStep = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;

  return (
    <div className="track-wrap">
      <form onSubmit={onSubmit} className="track-form">
        <div className="track-field">
          <label htmlFor="order-code">KODE TRANSAKSI *</label>
          <input
            id="order-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 30))}
            placeholder="Contoh: BC-261230-A7K9"
            autoCapitalize="characters"
            spellCheck={false}
            required
          />
        </div>
        <div className="track-field track-field-small">
          <label htmlFor="phone-last3">3 ANGKA TERAKHIR NO. WA *</label>
          <input
            id="phone-last3"
            value={last3}
            onChange={(e) => setLast3(e.target.value.replace(/\D/g, "").slice(0, 3))}
            placeholder="Contoh: 730"
            inputMode="numeric"
            pattern="\d{3}"
            maxLength={3}
            required
          />
        </div>
        <button type="submit" className="pub-btn track-submit" disabled={busy}>
          <Search size={16} /> {busy ? "MENCARI..." : "CEK STATUS"}
        </button>
      </form>

      {error && (
        <p className="track-error" role="alert">
          {error}
        </p>
      )}

      {order && meta && (
        <section className="track-result" aria-live="polite">
          <header className="track-result-head">
            <div>
              <span className="track-code">{order.order_code}</span>
              <h2>{order.customer_name}</h2>
              <p className="track-date">Dipesan pada {fmtWib(order.created_at)}</p>
            </div>
            <div className={`track-badge is-${order.status}`}>
              <StatusIcon status={order.status} />
              <span>{meta.label}</span>
            </div>
          </header>

          <p className="track-desc">{meta.desc}</p>

          {order.status !== "batal" && (
            <ol className="track-steps" aria-label="Progres pesanan">
              {STEPS.map((s, idx) => {
                const done = activeStep >= idx;
                return (
                  <li key={s} className={done ? "is-done" : ""}>
                    <span>{idx + 1}</span>
                    <b>{STATUS_META[s].label}</b>
                  </li>
                );
              })}
            </ol>
          )}

          {order.admin_note && (
            <div className="track-note">
              <strong>CATATAN ADMIN:</strong> {order.admin_note}
            </div>
          )}

          <div className="track-items-box">
            <h3>DETAIL BARANG</h3>
            <ul className="track-items">
              {order.items.map((it, idx) => (
                <li key={idx}>
                  <span>
                    {it.qty}× {it.name} <em>(Ukuran {it.size})</em>
                  </span>
                  <strong>{rupiah(it.price * it.qty)}</strong>
                </li>
              ))}
            </ul>
            <dl className="track-totals">
              <div>
                <dt>Metode Pengambilan</dt>
                <dd>{order.method}</dd>
              </div>
              <div>
                <dt>Subtotal</dt>
                <dd>{rupiah(order.subtotal)}</dd>
              </div>
              {order.discount_label && (
                <div>
                  <dt>Diskon ({order.discount_label})</dt>
                  <dd>-{rupiah(order.discount_amount)}</dd>
                </div>
              )}
              <div className="is-total">
                <dt>Total</dt>
                <dd>{rupiah(order.total)}</dd>
              </div>
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}

