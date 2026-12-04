import { requireStaff } from "@/lib/auth.ts";
import { db } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { saveClientAction } from "../actions.ts";

import { ClientsView } from "../views.tsx";

export const dynamic = "force-dynamic";

export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const { q = "" } = await searchParams;
  return <ClientsView database={db()} lang={lang} t={t} q={q} saveClientAction={saveClientAction} />;
}
