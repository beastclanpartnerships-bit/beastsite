import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentType } from "@/lib/admin/config";
import { saveItem } from "@/lib/admin/actions";
import ItemForm from "@/components/admin/ItemForm";

export default async function NewPage({ params }: { params: Promise<{ type: string }> }) {
  const { type: typeKey } = await params;
  const type = getContentType(typeKey);
  if (!type) notFound();

  const defaults: Record<string, unknown> = { published: false, kind: "article" };
  return (
    <>
      <Link href={`/admin/${type.key}`} className="admin-back">← KEMBALI KE {type.label.toUpperCase()}</Link>
      <h1 className="admin-title">TAMBAH {type.singular.toUpperCase()}</h1>
      <ItemForm type={type} initial={defaults} action={saveItem.bind(null, type.key, null)} />
    </>
  );
}
