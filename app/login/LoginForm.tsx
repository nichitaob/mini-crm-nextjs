"use client";

import { useActionState } from "react";

import type { Dict } from "@/lib/i18n.ts";

import { login } from "../actions.ts";

export function LoginForm({ t }: { t: Dict["login"] }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="login">
      <h1>Litera CRM</h1>
      <label>{t.password}<input type="password" name="password" required autoFocus /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={pending}>{t.enter}</button>
      <p className="hint">{t.hint}</p>
    </form>
  );
}
