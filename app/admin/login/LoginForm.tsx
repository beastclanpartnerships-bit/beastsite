"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/lib/admin/actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(login, undefined);
  return (
    <form action={formAction} className="admin-form" autoComplete="on">
      <div className="admin-field">
        <label htmlFor="username">Email atau Username</label>
        <input id="username" name="username" type="text" required minLength={3} maxLength={120} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="admin@beastclan.id atau username" />
      </div>
      <div className="admin-field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={6} maxLength={200} autoComplete="current-password" />
      </div>
      {state?.error && <p className="admin-error" role="alert">{state.error}</p>}
      <button type="submit" className="admin-btn" disabled={pending}>{pending ? "MASUK..." : "MASUK"}</button>
    </form>
  );
}
