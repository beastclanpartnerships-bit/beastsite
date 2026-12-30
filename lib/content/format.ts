export function fmtDate(value: string | null | undefined) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

// Tanggal hari ini menurut zona waktu WIB (format YYYY-MM-DD), dipakai untuk memisahkan event mendatang dan selesai.
export function jakartaToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}
