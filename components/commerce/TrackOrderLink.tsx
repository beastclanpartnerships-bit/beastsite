import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export default function TrackOrderLink() {
  return (
    <Link
      href="/cek-pesanan"
      className="track-link"
      aria-label="Cek status pesanan"
      title="Cek Status Pesanan"
    >
      <ShoppingCart size={17} />
    </Link>
  );
}

