import Link from "next/link";
import type { ReactNode } from "react";

import { dashboard, listClients, listOrders, STATUSES, totals, VAT, type Client, type Db, type Item, type Order, type Status } from "@/lib/queries.ts";
import { date, money, type Dict, type Lang } from "@/lib/translations.ts";

import { OrderForm } from "./orders/new/OrderForm.tsx";
import { Badge, OrdersTable } from "./ui.tsx";

type Locale = { lang: Lang; t: Dict };
type DataView = Locale & { database: Db };
type FormAction = (form: FormData) => void | Promise<void>;

export function HomeView({ database, lang, t }: DataView) {
  const d = dashboard(database);
  const max = Math.max(1, ...d.byMonth.map((m) => m.v));
  const recent = listOrders(database).slice(0, 8);

  return (
    <>
      <h1>{t.home.title}</h1>
      <section className="kpis">
        <div><span>{t.home.paidMonth}</span><b>{money(d.paidThisMonth, lang)}</b></div>
        <div><span>{t.home.unpaid}</span><b>{money(d.unpaid, lang)}</b></div>
        {(["new", "in_work", "ready"] as const).map((s) => (
          <div key={s}><span>{t.status[s]}</span><b>{d.open.find((o) => o.status === s)?.n ?? 0}</b></div>
        ))}
      </section>

      <div className="two">
        <section>
          <h2>{t.home.byMonth}</h2>
          <div className="bars" role="img" aria-label={t.home.byMonthLabel}>
            {[...d.byMonth].reverse().map((m) => (
              <div key={m.month} className="bar">
                <i style={{ height: `${(m.v / max) * 100}%` }} />
                <small>{t.home.months[Number(m.month.slice(5)) - 1]}</small>
                <em>{Math.round(m.v / 100 / 1000)}k</em>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>{t.home.overdue}</h2>
          {d.overdue.length ? (
            <ul className="list">
              {d.overdue.map((o) => (
                <li key={o.id}><Link href={`/orders/${o.id}`}>{o.number}</Link> {o.client_company || o.client_name}<span className="late">{t.home.due} {date(o.due_date, lang)}</span></li>
              ))}
            </ul>
          ) : <p className="empty">{t.home.nothingLate}</p>}
        </section>
      </div>

      <h2>{t.home.recent}</h2>
      <OrdersTable orders={recent} t={t} lang={lang} />
    </>
  );
}

export function OrdersView({ database, lang, t, status, newOrder }: DataView & { status?: string; newOrder?: ReactNode }) {
  const valid = STATUSES.some((s) => s.id === status) ? status : undefined;
  const orders = listOrders(database, { status: valid });

  return (
    <>
      {newOrder ? <div className="head"><h1>{t.orders.title}</h1>{newOrder}</div> : <h1>{t.orders.title}</h1>}
      <nav className="tabs" aria-label={t.orders.filter}>
        <Link href="/orders" className={!valid ? "on" : ""}>{t.orders.all}</Link>
        {STATUSES.map((s) => <Link key={s.id} href={`/orders?status=${s.id}`} className={valid === s.id ? "on" : ""}>{t.status[s.id]}</Link>)}
      </nav>
      <OrdersTable orders={orders} t={t} lang={lang} />
    </>
  );
}

export function NewOrderView({ database, lang, t, clientId, createOrderAction }: DataView & { clientId?: number; createOrderAction: (error: string | null, form: FormData) => Promise<string | null> }) {
  const clients = listClients(database).map((c) => ({ id: c.id, label: c.company ? `${c.company} (${c.name})` : c.name }));
  return (
    <>
      <h1>{t.newOrder.title}</h1>
      <OrderForm clients={clients} clientId={clientId} createOrderAction={createOrderAction} t={t.newOrder} locale={t.money.locale} lang={lang} />
    </>
  );
}

export function ClientsView({ database, lang, t, q, saveClientAction, searchAction }: DataView & { q: string; saveClientAction: FormAction; searchAction?: FormAction }) {
  const c = t.clients;
  const clients = listClients(database, q);

  return (
    <>
      <div className="head">
        <h1>{c.title}</h1>
        <form key={q} className="search" action={searchAction}><input name="q" defaultValue={q} placeholder={c.search} aria-label={c.searchLabel} /></form>
      </div>
      <table>
        <thead><tr><th>{t.table.client}</th><th>{c.phone}</th><th className="num">{c.orders}</th><th className="num">{c.paid}</th></tr></thead>
        <tbody>
          {clients.map((x) => (
            <tr key={x.id}>
              <td><Link href={`/clients/${x.id}`}>{x.company || x.name}</Link>{x.company && <small> · {x.name}</small>}</td>
              <td>{x.phone ?? "—"}</td>
              <td className="num">{x.orders}</td>
              <td className="num">{money(x.spent, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!clients.length && <p className="empty">{c.none}</p>}

      <details className="new">
        <summary>{c.new}</summary>
        <form action={saveClientAction} className="grid-form">
          <label>{c.name}<input name="name" required /></label>
          <label>{c.company}<input name="company" /></label>
          <label>{c.idno}<input name="idno" inputMode="numeric" pattern="\d{13}" title={c.idnoHint} /></label>
          <label>{c.phone}<input name="phone" type="tel" /></label>
          <label>{c.email}<input name="email" type="email" /></label>
          <label className="wide">{c.notes}<textarea name="notes" rows={2} /></label>
          <button>{c.save}</button>
        </form>
      </details>
    </>
  );
}

export function ClientView({ database, lang, t, client, saveClientAction }: DataView & { client: Client; saveClientAction: FormAction }) {
  const c = t.clients;
  const orders = listOrders(database, { clientId: client.id });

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

// what can follow what: the buttons only offer the sensible next steps
const NEXT: Record<Status, Status[]> = {
  new: ["in_work", "cancelled"],
  in_work: ["ready", "cancelled"],
  ready: ["delivered", "paid"],
  delivered: ["paid"],
  paid: [],
  cancelled: ["new"],
};

export function OrderView({ lang, t, order: o, items, setStatusAction, invoice }: Locale & { order: Order; items: Item[]; setStatusAction: FormAction; invoice: ReactNode }) {
  const L = t.order;
  const sum = totals(items);

  return (
    <>
      <div className="head">
        <h1>{L.title} {o.number}</h1>
        {invoice}
      </div>
      <p className="meta">
        <Badge status={o.status} t={t} /> <Link href={`/clients/${o.client_id}`}>{o.client_company || o.client_name}</Link> · {L.created} {date(o.created_at, lang)} · {L.due} {date(o.due_date, lang)}
        {o.paid_at && <> · {L.paidOn} {date(o.paid_at, lang)}</>}
      </p>

      <table>
        <thead><tr><th>{L.item}</th><th className="num">{L.qty}</th><th className="num">{L.price}</th><th className="num">{L.sum}</th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}><td>{i.description}</td><td className="num">{i.qty}</td><td className="num">{money(i.unit_price, lang)}</td><td className="num">{money(i.qty * i.unit_price, lang)}</td></tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={3}>{L.net}</td><td className="num">{money(sum.net, lang)}</td></tr>
          <tr><td colSpan={3}>{L.vat} {VAT * 100}%</td><td className="num">{money(sum.vat, lang)}</td></tr>
          <tr className="total"><td colSpan={3}>{L.total}</td><td className="num">{money(sum.gross, lang)}</td></tr>
        </tfoot>
      </table>

      {NEXT[o.status].length > 0 && (
        <form action={setStatusAction} className="actions">
          {/* A field named "id" would shadow form.id when React includes the submit button in FormData. */}
          <input type="hidden" name="order_id" value={o.id} />
          <span>{L.moveTo}</span>
          {NEXT[o.status].map((s) => (
            <button key={s} name="status" value={s} className={s === "cancelled" ? "quiet danger" : ""}>{t.statusAction[s]}</button>
          ))}
        </form>
      )}
    </>
  );
}
