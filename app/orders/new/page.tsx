import { requireStaff } from "@/lib/auth.ts";
import { db, listClients } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { OrderForm } from "./OrderForm.tsx";

export const dynamic = "force-dynamic";

export default async function NewOrder({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const { client } = await searchParams;
  const clients = listClients(db()).map((c) => ({ id: c.id, label: c.company ? `${c.company} (${c.name})` : c.name }));
  return (
    <>
      <h1>{t.newOrder.title}</h1>
      <OrderForm clients={clients} clientId={Number(client) || undefined} t={t.newOrder} locale={t.money.locale} lang={lang} />
    </>
  );
}
