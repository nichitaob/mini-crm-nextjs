"use client";

import { useActionState, useState } from "react";

import type { Dict, Lang } from "@/lib/translations.ts";

interface Row { key: number; description: string; qty: string; price: string }

let nextKey = 1;

export function OrderForm({ clients, clientId, t, locale, lang, createOrderAction }: {
  clients: { id: number; label: string }[];
  clientId?: number;
  t: Dict["newOrder"];
  locale: string;
  lang: Lang;
  createOrderAction: (error: string | null, form: FormData) => Promise<string | null>;
}) {
  const [error, action, pending] = useActionState(createOrderAction, null);
  const [rows, setRows] = useState<Row[]>([{ key: 0, description: "", qty: "1", price: "" }]);
  const lei = (n: number) => n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " lei";
  const num = (s: string) => Number(s.replace(",", ".")) || 0;

  const update = (key: number, field: keyof Row, value: string) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  const add = (d = "", q = "1", p = "") => setRows((rs) => [...rs.filter((r) => r.description || r.price), { key: nextKey++, description: d, qty: q, price: p }]);
  const net = rows.reduce((s, r) => s + (Number(r.qty) || 0) * num(r.price), 0);

  return (
    <form action={action} className="order-form" lang={lang}>
      <label>{t.client}
        <select name="client_id" defaultValue={clientId} required>
          <option value="">{t.pick}</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </label>
      <label>{t.due}<input type="date" name="due_date" /></label>

      <table className="rows">
        <thead><tr><th>{t.item}</th><th className="num">{t.qty}</th><th className="num">{t.priceLei}</th><th className="num">{t.amount}</th><th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td><input name="description" value={r.description} onChange={(e) => update(r.key, "description", e.target.value)} aria-label={t.item} /></td>
              <td><input name="qty" type="number" min="1" step="1" value={r.qty} onChange={(e) => update(r.key, "qty", e.target.value)} aria-label={t.quantity} className="num" /></td>
              <td><input name="price" inputMode="decimal" value={r.price} onChange={(e) => update(r.key, "price", e.target.value)} aria-label={t.priceLei} className="num" /></td>
              <td className="num">{lei((Number(r.qty) || 0) * num(r.price))}</td>
              <td>{rows.length > 1 && <button type="button" className="quiet" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} aria-label={t.deleteRow}>×</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="presets">
        <button type="button" className="quiet" onClick={() => add()}>{t.emptyRow}</button>
        {t.presets.map(([d, q, p]) => <button key={d} type="button" className="quiet" onClick={() => add(d, q, p)}>+ {d.split(",")[0]}</button>)}
      </div>

      <p className="sum">{t.net} <b>{lei(net)}</b> · {t.gross} <b>{lei(net * 1.2)}</b></p>
      {error && <p className="error">{error}</p>}
      <button disabled={pending}>{pending ? t.saving : t.create}</button>
    </form>
  );
}
