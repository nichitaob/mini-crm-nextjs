import Link from "next/link";
import { notFound } from "next/navigation";

import { requireStaff } from "@/lib/auth.ts";
import { db, getItems, getOrder, totals, VAT, type Status } from "@/lib/db.ts";
import { date, getDict, money } from "@/lib/i18n.ts";

import { setStatusAction } from "../../actions.ts";
import { Badge } from "../../ui.tsx";

export const dynamic = "force-dynamic";

// what can follow what: the buttons only offer the sensible next steps
const NEXT: Record<Status, Status[]> = {
  new: ["in_work", "cancelled"],
  in_work: ["ready", "cancelled"],
  ready: ["delivered", "paid"],
  delivered: ["paid"],
  paid: [],
  cancelled: ["new"],
};

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const L = t.order;
  const id = Number((await params).id);
  const o = getOrder(db(), id);
  if (!o) notFound();
  const items = getItems(db(), id);
  const sum = totals(items);

  return (
    <>
      <div className="head">
        <h1>{L.title} {o.number}</h1>
        <a className="button" href={`/orders/${o.id}/invoice`} target="_blank" rel="noopener">{L.invoice}</a>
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
          <input type="hidden" name="id" value={o.id} />
          <span>{L.moveTo}</span>
          {NEXT[o.status].map((s) => (
            <button key={s} name="status" value={s} className={s === "cancelled" ? "quiet danger" : ""}>{t.statusAction[s]}</button>
          ))}
        </form>
      )}
    </>
  );
}
