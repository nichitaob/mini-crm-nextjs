import { requireStaff } from "@/lib/auth.ts";
import { db } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { createOrderAction } from "../../actions.ts";
import { NewOrderView } from "../../views.tsx";

export const dynamic = "force-dynamic";

export default async function NewOrder({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const { client } = await searchParams;
  return <NewOrderView database={db()} lang={lang} t={t} clientId={Number(client) || undefined} createOrderAction={createOrderAction} />;
}
