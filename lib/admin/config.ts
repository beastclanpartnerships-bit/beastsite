export type FieldType = "text" | "textarea" | "date" | "datetime" | "number" | "url" | "checkbox" | "image" | "select" | "table";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
  listed?: boolean; // tampil di tabel daftar
};

export type ContentType = {
  key: "events" | "articles" | "merch" | "instagram_posts" | "discounts";
  label: string;
  singular: string;
  fields: Field[];
};

export const contentTypes: ContentType[] = [
  {
    key: "events",
    label: "Event",
    singular: "Event",
    fields: [
      { name: "title", label: "Judul event", type: "text", required: true, listed: true },
      { name: "event_date", label: "Tanggal", type: "date", required: true, listed: true },
      { name: "location", label: "Lokasi", type: "text", listed: true },
      { name: "description", label: "Deskripsi", type: "textarea" },
      { name: "image_url", label: "Foto", type: "image" },
      { name: "ticket_url", label: "Link tiket (opsional)", type: "url" },
      { name: "published", label: "Tampilkan di website", type: "checkbox", listed: true }
    ]
  },
  {
    key: "articles",
    label: "Artikel & Pengumuman",
    singular: "Artikel",
    fields: [
      { name: "title", label: "Judul", type: "text", required: true, listed: true },
      { name: "slug", label: "Slug (URL, kosongkan untuk otomatis)", type: "text", hint: "Contoh: pengumuman-block-party", listed: true },
      {
        name: "kind",
        label: "Jenis",
        type: "select",
        listed: true,
        options: [
          { value: "article", label: "Artikel" },
          { value: "announcement", label: "Pengumuman" },
          { value: "notice", label: "Pemberitahuan (muncul sebagai popup)" }
        ]
      },
      { name: "author", label: "Penulis (opsional)", type: "text", listed: true },
      { name: "tags", label: "Tag (pisahkan dengan koma)", type: "text", hint: "Contoh: event, komunitas, rilis" },
      { name: "source_url", label: "Link sumber (YouTube, Instagram, atau website)", type: "url", hint: "Jika diisi dan foto sampul kosong, gambar diambil otomatis dari link ini. YouTube dan Instagram juga ditampilkan sebagai embed." },
      { name: "excerpt", label: "Ringkasan singkat", type: "textarea" },
      { name: "body", label: "Isi lengkap", type: "textarea" },
      { name: "cover_url", label: "Foto sampul", type: "image" },
      { name: "published_at", label: "Tanggal terbit", type: "date" },
      { name: "popup_from", label: "Popup: tanggal pemberitahuan (khusus Pemberitahuan)", type: "date", hint: "Pemberitahuan tampil sebagai popup sampai tanggal berakhir. Jika tanggal berakhir kosong, memakai tanggal ini." },
      { name: "popup_until", label: "Popup: tanggal berakhir (opsional)", type: "date" },
      { name: "published", label: "Tampilkan di website", type: "checkbox", listed: true }
    ]
  },
  {
    key: "merch",
    label: "Merchandise",
    singular: "Merchandise",
    fields: [
      { name: "name", label: "Nama produk", type: "text", required: true, listed: true },
      { name: "price_idr", label: "Harga (Rp)", type: "number", required: true, listed: true },
      { name: "description", label: "Deskripsi (enter akan tampil apa adanya)", type: "textarea" },
      { name: "spec_table", label: "Tabel ukuran / varian (opsional)", type: "table", hint: "Contoh: kolom Ukuran, Lebar, Panjang, Berat. Isi baris pertama sebagai judul kolom." },
      { name: "image_url", label: "Foto produk", type: "image" },
      { name: "buy_url", label: "Link pembelian", type: "url" },
      { name: "published", label: "Tampilkan di website", type: "checkbox", listed: true }
    ]
  },
  {
    key: "instagram_posts",
    label: "Postingan Instagram",
    singular: "Postingan Instagram",
    fields: [
      { name: "post_url", label: "Link postingan Instagram", type: "url", required: true, listed: true, hint: "Salin link dari Instagram, contoh: https://www.instagram.com/p/XXXXXXXX/ (postingan Reels juga bisa)" },
      { name: "caption", label: "Keterangan (untuk admin)", type: "text", listed: true },
      { name: "sort_order", label: "Urutan tampil (angka kecil lebih dulu)", type: "number", listed: true },
      { name: "published", label: "Tampilkan di website", type: "checkbox", listed: true }
    ]
  },
  {
    key: "discounts",
    label: "Diskon & Voucher",
    singular: "Diskon",
    fields: [
      { name: "name", label: "Nama promo (ditampilkan ke pembeli)", type: "text", required: true, listed: true },
      { name: "code", label: "Kode redeem (kosongkan untuk diskon otomatis)", type: "text", listed: true, hint: "Contoh: BEAST10. Huruf besar/kecil tidak berpengaruh." },
      {
        name: "kind",
        label: "Jenis diskon",
        type: "select",
        listed: true,
        options: [
          { value: "percent", label: "Persen (%)" },
          { value: "fixed", label: "Potongan nominal (Rp)" }
        ]
      },
      { name: "value", label: "Nilai (angka persen atau rupiah)", type: "number", required: true, listed: true, hint: "Untuk persen isi 10 berarti diskon 10%." },
      { name: "min_subtotal", label: "Minimal belanja (Rp, 0 = tanpa minimum)", type: "number" },
      { name: "starts_at", label: "Mulai berlaku (WIB)", type: "datetime", listed: true },
      { name: "ends_at", label: "Berakhir (WIB, kosongkan jika tanpa batas)", type: "datetime", listed: true },
      { name: "active", label: "Aktif", type: "checkbox", listed: true }
    ]
  }
];

export function getContentType(key: string) {
  return contentTypes.find((c) => c.key === key);
}
