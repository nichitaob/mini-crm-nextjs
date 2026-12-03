import Link from "next/link";

import { requireStaff } from "@/lib/auth.ts";
import { dashboard, db, listOrders } from "@/lib/db.ts";
import { date, getDict, money } from "@/lib/i18n.ts";

import { OrdersTable } from "./ui.tsx";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireStaff();
  const { lang, t } = await getDict();
  const d = dashboard(db());
  const max = Math.max(1, ...d.byMonth.map((m) => m.v));
  const recent = listOrders(db()).slice(0, 8);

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
