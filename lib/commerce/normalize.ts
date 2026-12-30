// Nomor WhatsApp dalam format internasional tanpa tanda plus, contoh 0812... menjadi 62812...
export function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
}

export function isValidPhone(raw: string) {
  const n = normalizePhone(raw);
  return /^62\d{8,13}$/.test(n);
}
