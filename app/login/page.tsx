import { getDict } from "@/lib/i18n.ts";

import { LoginForm } from "./LoginForm.tsx";

export default async function Login() {
  const { t } = await getDict();
  return <LoginForm t={t.login} />;
}
