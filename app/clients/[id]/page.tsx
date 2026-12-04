import { notFound } from "next/navigation";

import { requireStaff } from "@/lib/auth.ts";
import { db, getClient } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { saveClientAction } from "../../actions.ts";

import { ClientView } from "../../views.tsx";

export const dynamic = "force-dynamic";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const id = Number((await params).id);
  const client = getClient(db(), id);
  if (!client) notFound();
  return <ClientView database={db()} lang={lang} t={t} client={client} saveClientAction={saveClientAction} />;
}
