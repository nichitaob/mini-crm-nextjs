import Link from "next/link";
import { notFound } from "next/navigation";

import { requireStaff } from "@/lib/auth.ts";
import { db, getClient, listOrders } from "@/lib/db.ts";
import { date, getDict } from "@/lib/i18n.ts";

import { saveClientAction } from "../../actions.ts";
import { OrdersTable } from "../../ui.tsx";

export const dynamic = "force-dynamic";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const c = t.clients;
  const id = Number((await params).id);
  const client = getClient(db(), id);
  if (!client) notFound();
  const orders = listOrders(db(), { clientId: id });

  return (
    <>
      <div className="head">
        <h1>{client.company || client.name}</h1>
        <Link className="button" href={`/orders/new?client=${client.id}`}>{c.newOrder}</Link>
      </div>
      <div className="two">
        <section>
          <h2>{t.orders.title}</h2>
          <OrdersTable orders={orders} t={t} lang={lang} showClient={false} />
        </section>
        <section>
          <h2>{c.data}</h2>
          <form action={saveClientAction} className="grid-form one">
            <input type="hidden" name="id" value={client.id} />
            <label>{c.name}<input name="name" defaultValue={client.name} required /></label>
            <label>{c.company}<input name="company" defaultValue={client.company ?? ""} /></label>
            <label>{c.idno}<input name="idno" defaultValue={client.idno ?? ""} inputMode="numeric" pattern="\d{13}" title={c.idnoHint} /></label>
            <label>{c.phone}<input name="phone" type="tel" defaultValue={client.phone ?? ""} /></label>
            <label>{c.email}<input name="email" type="email" defaultValue={client.email ?? ""} /></label>
            <label>{c.notes}<textarea name="notes" rows={3} defaultValue={client.notes ?? ""} /></label>
            <button>{c.save}</button>
          </form>
          <p className="hint">{c.since} {date(client.created_at, lang)}</p>
        </section>
      </div>
    </>
  );
}
