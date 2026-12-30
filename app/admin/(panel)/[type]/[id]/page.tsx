import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getContentType } from "@/lib/admin/config";
import { saveItem } from "@/lib/admin/actions";
import ItemForm from "@/components/admin/ItemForm";

export default async function EditPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type: typeKey, id } = await params;
  const type = getContentType(typeKey);
  if (!type) notFound();

  const supabase = await createClient();
  const { data: row } = await supabase.from(type.key).select("*").eq("id", id).maybeSingle();
  if (!row) notFound();

  return (
    <>
      <Link href={`/admin/${type.key}`} className="admin-back">← KEMBALI KE {type.label.toUpperCase()}</Link>
      <h1 className="admin-title">UBAH {type.singular.toUpperCase()}</h1>
      <ItemForm
        type={type}
        initial={row as Record<string, unknown>}
        action={saveItem.bind(null, type.key, id)}
      />
    </>
  );
}
