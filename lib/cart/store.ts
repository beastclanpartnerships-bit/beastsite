import type { CartItem } from "@/lib/commerce/money";

// Keranjang disimpan di browser (localStorage) dan dibagikan lewat useSyncExternalStore.
// Tidak ada data pembeli yang dikirim ke server.
const KEY = "beastclan-cart-v1";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY;

function read(): CartItem[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : EMPTY;
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cachedItems = EMPTY;
  }
  return cachedItems;
}

export function getCartSnapshot() {
  return read();
}

export function getServerCartSnapshot() {
  return EMPTY;
}

export function subscribeCart(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function writeCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

// Tambah item ke keranjang, dibatasi stok yang diinput admin.
export function addToCart(item: Omit<CartItem, "key" | "qty">, qty: number) {
  const items = [...read()];
  const key = `${item.merchId}:${item.size}`;
  const idx = items.findIndex((i) => i.key === key);
  const current = idx >= 0 ? items[idx].qty : 0;
  const nextQty = Math.min(item.stock, current + qty);
  if (idx >= 0) items[idx] = { ...items[idx], qty: nextQty, stock: item.stock, price: item.price };
  else items.push({ ...item, key, qty: nextQty });
  writeCart(items);
}

export function updateQty(key: string, qty: number) {
  const items = read()
    .map((i) => (i.key === key ? { ...i, qty: Math.max(0, Math.min(i.stock, qty)) } : i))
    .filter((i) => i.qty > 0);
  writeCart(items);
}

export function removeItem(key: string) {
  writeCart(read().filter((i) => i.key !== key));
}

export function clearCart() {
  writeCart(EMPTY);
}
