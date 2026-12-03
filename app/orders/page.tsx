import Link from "next/link";

import { requireStaff } from "@/lib/auth.ts";
import { db, listOrders, STATUSES } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { OrdersTable } from "../ui.tsx";

export const dynamic = "force-dynamic";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const { status } = await searchParams;
  const valid = STATUSES.some((s) => s.id === status) ? status : undefined;
  const orders = listOrders(db(), { status: valid });

  return (
    <>
      <h1>{t.orders.title}</h1>
      <nav className="tabs" aria-label={t.orders.filter}>
        <Link href="/orders" className={!valid ? "on" : ""}>{t.orders.all}</Link>
        {STATUSES.map((s) => <Link key={s.id} href={`/orders?status=${s.id}`} className={valid === s.id ? "on" : ""}>{t.status[s.id]}</Link>)}
      </nav>
      <OrdersTable orders={orders} t={t} lang={lang} />
    </>
  );
}
