import { getActiveNotices } from "@/lib/content/notices";
import NoticePopup from "@/components/popup/NoticePopup";

// Server component: mengambil pemberitahuan aktif lalu menyerahkannya ke popup di browser.
export default async function NoticeHost() {
  const notices = await getActiveNotices();
  if (!notices.length) return null;
  return <NoticePopup notices={notices} />;
}
