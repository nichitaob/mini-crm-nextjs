import { notFound } from "next/navigation";

import { requireStaff } from "@/lib/auth.ts";
import { db, getItems, getOrder } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { setStatusAction } from "../../actions.ts";

import { OrderView } from "../../views.tsx";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const id = Number((await params).id);
  const o = getOrder(db(), id);
  if (!o) notFound();
  const items = getItems(db(), id);
  return <OrderView lang={lang} t={t} order={o} items={items} setStatusAction={setStatusAction}
    invoice={<a className="button" href={`/orders/${o.id}/invoice`} target="_blank" rel="noopener">{t.order.invoice}</a>} />;
}
