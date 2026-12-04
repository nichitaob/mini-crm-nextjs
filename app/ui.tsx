import Link from "next/link";

import type { Order, Status } from "@/lib/queries.ts";
import { date, money, type Dict, type Lang } from "@/lib/translations.ts";

export function Badge({ status, t }: { status: Status; t: Dict }) {
  return <span className={`badge s-${status}`}>{t.status[status]}</span>;
}

export function OrdersTable({ orders, t, lang, showClient = true }: { orders: Order[]; t: Dict; lang: Lang; showClient?: boolean }) {
  if (!orders.length) return <p className="empty">{t.table.empty}</p>;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <table>
      <thead>
        <tr><th>{t.table.no}</th>{showClient && <th>{t.table.client}</th>}<th>{t.table.due}</th><th>{t.table.status}</th><th className="num">{t.table.net}</th></tr>
      </thead>
      <tbody>
        {orders.map((o) => {
          const late = o.due_date && o.due_date < today && ["new", "in_work"].includes(o.status);
          return (
            <tr key={o.id}>
              <td><Link href={`/orders/${o.id}`}>{o.number}</Link></td>
              {showClient && <td>{o.client_company || o.client_name}</td>}
              <td className={late ? "late" : ""}>{date(o.due_date, lang)}{late ? ` · ${t.table.late}` : ""}</td>
              <td><Badge status={o.status} t={t} /></td>
              <td className="num">{money(o.total, lang)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
