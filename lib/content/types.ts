export type EventItem = {
  id: string;
  title: string;
  event_date: string;
  location: string | null;
  description: string | null;
  image_url: string | null;
  ticket_url: string | null;
};

export type ArticleItem = {
  id: string;
  title: string;
  slug: string;
  kind: "article" | "announcement" | "notice";
  excerpt: string | null;
  cover_url: string | null;
  published_at: string | null;
};

export type MerchItem = {
  id: string;
  name: string;
  price_idr: number;
  description: string | null;
  image_url: string | null;
  buy_url: string | null;
  stock: number | null;
  spec_table: string[][] | null;
};

export type InstagramPost = {
  id: string;
  post_url: string;
  caption: string | null;
};

export const KIND_LABEL: Record<"article" | "announcement" | "notice", string> = {
  article: "ARTIKEL",
  announcement: "PENGUMUMAN",
  notice: "PEMBERITAHUAN"
};
