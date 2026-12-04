import { createOrder, EmptyOrder, saveClient, setStatus, STATUSES, type Db, type Item, type Status } from "./queries.ts";
import type { Dict } from "./translations.ts";

export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export function saveClientForm(d: Db, form: FormData) {
  const name = str(form, "name");
  if (!name) return;
  return saveClient(d, {
    id: Number(form.get("id")) || undefined,
    name,
    company: str(form, "company"),
    idno: str(form, "idno"),
    phone: str(form, "phone"),
    email: str(form, "email"),
    notes: str(form, "notes"),
  });
}

export function createOrderForm(d: Db, form: FormData, t: Dict): number | string {
  const clientId = Number(form.get("client_id"));
  const descriptions = form.getAll("description").map(String);
  const qtys = form.getAll("qty").map(Number);
  const prices = form.getAll("price").map((p) => Math.round(Number(String(p).replace(",", ".")) * 100));
  const items: Item[] = descriptions.map((description, i) => ({ description, qty: qtys[i], unit_price: prices[i] }));
  if (items.some((i) => i.description && (!Number.isFinite(i.qty) || !Number.isFinite(i.unit_price)))) return t.newOrder.checkNumbers;
  try {
    return createOrder(d, clientId, items, str(form, "due_date") || null);
  } catch (e) {
    return e instanceof EmptyOrder ? t.newOrder.atLeastOne : t.newOrder.notSaved;
  }
}

export function setStatusForm(d: Db, form: FormData) {
  const id = Number(form.get("order_id") ?? form.get("id"));
  const status = String(form.get("status")) as Status;
  if (STATUSES.some((s) => s.id === status)) setStatus(d, id, status);
  return id;
}
