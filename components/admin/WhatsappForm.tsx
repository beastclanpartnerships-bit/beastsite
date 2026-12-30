"use client";

import { useActionState } from "react";
import { saveWhatsapp } from "@/lib/admin/siteActions";
import type { FormState } from "@/lib/admin/actions";

export default function WhatsappForm({ initial }: { initial: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveWhatsapp, undefined);
  return (
    <form action={action} className="admin-form">
      <div className="admin-field">
        <label htmlFor="whatsapp_number">Nomor WhatsApp admin</label>
        <input id="whatsapp_number" name="whatsapp_number" defaultValue={initial} inputMode="numeric" required />
      </div>
      {state?.error && <p className="admin-error" role="alert">{state.error}</p>}
      {state && "ok" in state && <p className="admin-ok" role="status">Nomor WhatsApp disimpan.</p>}
      <button type="submit" className="admin-btn" disabled={pending}>{pending ? "MENYIMPAN..." : "SIMPAN NOMOR"}</button>
    </form>
  );
}
