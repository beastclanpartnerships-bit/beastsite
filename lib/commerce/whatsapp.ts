import { rupiah, type CartItem, type Discount } from "@/lib/commerce/money";

export type OrderForm = {
  name: string;
  phone: string;
  method: "COD" | "Kirim Ekspedisi";
  address: string;
  notes: string;
};

// Menyusun pesan pemesanan. Pembeli tetap mengirim pesan sendiri lewat WhatsApp,
// sehingga admin menerima detail resmi dan bisa mengonfirmasi stok serta total.
export function buildOrderMessage(items: CartItem[], subtotal: number, discount: Discount | null, form: OrderForm, orderCode?: string) {
  const total = Math.max(0, subtotal - (discount?.amount ?? 0));
  const lines: string[] = [];
  lines.push("Halo Admin! Saya mau pesan merch Beastclan.");
  if (orderCode) lines.push(`*Kode Transaksi: ${orderCode}*`);
  lines.push("");
  lines.push("*Detail pesanan:*");
  items.forEach((i, idx) => {
    lines.push(`${idx + 1}. ${i.name} | Ukuran ${i.size} | ${i.qty} pcs x ${rupiah(i.price)} = ${rupiah(i.price * i.qty)}`);
  });
  lines.push("");
  lines.push(`Subtotal: ${rupiah(subtotal)}`);
  if (discount) lines.push(`Diskon ${discount.label}: -${rupiah(discount.amount)}`);
  lines.push(`*Total sementara: ${rupiah(total)}*`);
  lines.push("");
  lines.push("*Data pemesan:*");
  lines.push(`• Nama: ${form.name}`);
  lines.push(`• No. WhatsApp: ${form.phone}`);
  lines.push(`• Metode: ${form.method}`);
  if (form.method === "Kirim Ekspedisi") lines.push(`• Alamat lengkap: ${form.address}`);
  if (form.notes) lines.push(`• Catatan: ${form.notes}`);
  lines.push("");
  lines.push("Mohon info total final dan nomor rekening pembayarannya ya. Terima kasih!");
  return lines.join("\n");
}

export function whatsappUrl(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
