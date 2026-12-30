export type CartItem = {
  key: string; // merchId + ukuran
  merchId: string;
  name: string;
  size: string;
  price: number;
  qty: number;
  stock: number;
  image: string | null;
};

export type Discount = {
  label: string; // ditampilkan ke pembeli
  amount: number;
  source: "code" | "auto";
  code?: string;
};

export function rupiah(n: number) {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

export function subtotalOf(items: CartItem[]) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

// Diskon terbaik yang dipakai: kode redeem atau diskon otomatis, tidak ditumpuk.
export function pickDiscount(
  subtotal: number,
  code: { valid: boolean; name?: string; code?: string; amount?: number } | null,
  auto: { name: string; kind: "percent" | "fixed"; value: number; min_subtotal: number } | null
): Discount | null {
  const candidates: Discount[] = [];
  if (code?.valid && code.amount) {
    candidates.push({ label: `${code.name} (${code.code})`, amount: code.amount, source: "code", code: code.code });
  }
  if (auto && subtotal >= auto.min_subtotal) {
    const amount = auto.kind === "percent" ? Math.floor((subtotal * auto.value) / 100) : Math.min(auto.value, subtotal);
    candidates.push({ label: auto.name, amount, source: "auto" });
  }
  if (!candidates.length) return null;
  return candidates.reduce((best, c) => (c.amount > best.amount ? c : best));
}

export function autoAmount(subtotal: number, auto: { kind: "percent" | "fixed"; value: number; min_subtotal: number } | null) {
  if (!auto || subtotal < auto.min_subtotal) return 0;
  return auto.kind === "percent" ? Math.floor((subtotal * auto.value) / 100) : Math.min(auto.value, subtotal);
}
