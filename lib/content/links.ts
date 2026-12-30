import { isSafePublicUrl } from "@/lib/content/safeUrl";

// Membaca informasi dari link sumber: ID YouTube, link embed Instagram, dan gambar pratinjau (Open Graph).

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

export function instagramEmbed(url: string): string | null {
  const m = url.match(/instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)/);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed` : null;
}

// Gambar sampul otomatis dari link. Di-cache oleh database karena disimpan saat admin menyimpan artikel.
export async function resolveCover(url: string): Promise<string | null> {
  if (!isSafePublicUrl(url)) return null;
  const yt = youtubeId(url);
  if (yt) return `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    const res = await fetch(u.toString(), {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BeastclanBot/1.0)" },
      signal: AbortSignal.timeout(6000),
      redirect: "follow"
    });
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 300_000);
    const m =
      html.match(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image(?::secure_url)?["']/i);
    if (!m) return null;
    return new URL(m[1].replace(/&amp;/g, "&"), u).toString();
  } catch {
    return null;
  }
}
