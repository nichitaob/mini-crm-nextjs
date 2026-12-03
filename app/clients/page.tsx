import Link from "next/link";

import { requireStaff } from "@/lib/auth.ts";
import { db, listClients } from "@/lib/db.ts";
import { getDict, money } from "@/lib/i18n.ts";

import { saveClientAction } from "../actions.ts";

export const dynamic = "force-dynamic";

export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireStaff();
  const { lang, t } = await getDict();
  const c = t.clients;
  const { q = "" } = await searchParams;
  const clients = listClients(db(), q);

  return (
    <>
      <div className="head">
        <h1>{c.title}</h1>
        <form className="search"><input name="q" defaultValue={q} placeholder={c.search} aria-label={c.searchLabel} /></form>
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
