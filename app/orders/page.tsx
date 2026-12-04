import { requireStaff } from "@/lib/auth.ts";
import { db } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { OrdersView } from "../views.tsx";

export const dynamic = "force-dynamic";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const { status } = await searchParams;
  return <OrdersView database={db()} lang={lang} t={t} status={status} />;
}
