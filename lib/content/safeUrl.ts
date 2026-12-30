// Hanya link http/https ke alamat publik yang boleh dipakai (mencegah javascript:, localhost, dan IP internal).
export function isSafePublicUrl(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return false;
  if (host === "::1" || host.startsWith("[") || host.startsWith("fc") || host.startsWith("fd")) return false;
  // karakter yang bisa merusak nilai CSS url('...') pada gambar sampul
  if (/['"()\\\s]/.test(raw)) return false;
  return true;
}
