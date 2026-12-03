import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Status = "new" | "in_work" | "ready" | "delivered" | "paid" | "cancelled";

export const STATUSES: { id: Status; label: string }[] = [
  { id: "new", label: "Nouă" },
  { id: "in_work", label: "În lucru" },
  { id: "ready", label: "Gata" },
  { id: "delivered", label: "Livrată" },
  { id: "paid", label: "Achitată" },
  { id: "cancelled", label: "Anulată" },
];

export interface Client {
  id: number;
  name: string;
  company: string | null;
  idno: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
  created_at: string;
}

export interface Item {
  id?: number;
  description: string;
  qty: number;
  unit_price: number; // bani (1/100 lei), never floats for money
}

export interface Order {
  id: number;
  client_id: number;
  number: string;
  status: Status;
  due_date: string | null;
  created_at: string;
  paid_at: string | null;
  client_name: string;
  client_company: string | null;
  total: number;
}

const SCHEMA = `
create table if not exists clients (
  id integer primary key, name text not null, company text, idno text, phone text, email text, notes text,
  created_at text not null default (date('now'))
);
create table if not exists orders (
  id integer primary key, client_id integer not null references clients(id), number text not null unique,
  status text not null default 'new', due_date text, created_at text not null default (date('now')), paid_at text
);
create table if not exists order_items (
  id integer primary key, order_id integer not null references orders(id) on delete cascade,
  description text not null, qty integer not null check (qty > 0), unit_price integer not null check (unit_price >= 0)
);
create index if not exists orders_by_client on orders (client_id);
`;

export const VAT = 0.2;

export class EmptyOrder extends Error {
  constructor() {
    super("An order needs at least one line.");
  }
}

export function openDb(path = process.env.CRM_DB ?? "data/crm.db") {
  if (path !== ":memory:") mkdirSync("data", { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("pragma foreign_keys = on; pragma journal_mode = wal;");
  db.exec(SCHEMA);
  return db;
}

type Db = ReturnType<typeof openDb>;

// one connection per server process (Next.js reloads modules in dev, so keep it on globalThis)
const g = globalThis as unknown as { __crm?: Db };
export const db = (): Db => (g.__crm ??= openDb());

const ORDER_SELECT = `
  select o.*, c.name as client_name, c.company as client_company,
         coalesce((select sum(qty * unit_price) from order_items i where i.order_id = o.id), 0) as total
  from orders o join clients c on c.id = o.client_id`;

export function listClients(d: Db, q = ""): (Client & { orders: number; spent: number })[] {
  const like = `%${q.trim()}%`;
  return d.prepare(`
    select c.*, count(o.id) as orders,
           coalesce(sum(case when o.status = 'paid' then (select sum(qty * unit_price) from order_items i where i.order_id = o.id) end), 0) as spent
    from clients c left join orders o on o.client_id = c.id
    where ? = '%%' or c.name like ? or c.company like ? or c.phone like ? or c.idno like ?
    group by c.id order by c.name collate nocase`).all(like, like, like, like, like) as never;
}

export const getClient = (d: Db, id: number) => d.prepare("select * from clients where id = ?").get(id) as Client | undefined;

export function saveClient(d: Db, c: Partial<Client> & { name: string }): number {
  const vals = [c.name.trim(), c.company || null, c.idno || null, c.phone || null, c.email || null, c.notes || null];
  if (c.id) {
    d.prepare("update clients set name=?, company=?, idno=?, phone=?, email=?, notes=? where id=?").run(...vals, c.id);
    return c.id;
  }
  return Number(d.prepare("insert into clients (name, company, idno, phone, email, notes) values (?, ?, ?, ?, ?, ?)").run(...vals).lastInsertRowid);
}

export function listOrders(d: Db, opts: { status?: string; clientId?: number } = {}): Order[] {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (opts.status) { where.push("o.status = ?"); args.push(opts.status); }
  if (opts.clientId) { where.push("o.client_id = ?"); args.push(opts.clientId); }
  return d.prepare(`${ORDER_SELECT} ${where.length ? "where " + where.join(" and ") : ""} order by o.id desc`).all(...args) as never;
}

export const getOrder = (d: Db, id: number) => d.prepare(`${ORDER_SELECT} where o.id = ?`).get(id) as Order | undefined;
export const getItems = (d: Db, orderId: number) =>
  d.prepare("select id, description, qty, unit_price from order_items where order_id = ? order by id").all(orderId) as unknown as Item[];

/** Next number in this year's series: LT-2026-0001, LT-2026-0002 ... */
export function nextNumber(d: Db, year = new Date().getFullYear()): string {
  const row = d.prepare("select max(cast(substr(number, 9) as integer)) as n from orders where number like ?").get(`LT-${year}-%`) as { n: number | null };
  return `LT-${year}-${String((row.n ?? 0) + 1).padStart(4, "0")}`;
}

export function createOrder(d: Db, clientId: number, items: Item[], dueDate: string | null): number {
  const clean = items.filter((i) => i.description.trim() && i.qty > 0 && i.unit_price >= 0);
  if (!clean.length) throw new EmptyOrder();
  d.exec("begin immediate"); // the number is read and used in one transaction, so two users can't get the same one
  try {
    const id = Number(d.prepare("insert into orders (client_id, number, due_date) values (?, ?, ?)").run(clientId, nextNumber(d), dueDate || null).lastInsertRowid);
    const ins = d.prepare("insert into order_items (order_id, description, qty, unit_price) values (?, ?, ?, ?)");
    for (const i of clean) ins.run(id, i.description.trim(), Math.round(i.qty), Math.round(i.unit_price));
    d.exec("commit");
    return id;
  } catch (e) {
    d.exec("rollback");
    throw e;
  }
}

export function setStatus(d: Db, id: number, status: Status) {
  d.prepare("update orders set status = ?, paid_at = case when ? = 'paid' then date('now') else paid_at end where id = ?").run(status, status, id);
}

export function totals(items: Item[]) {
  const net = items.reduce((s, i) => s + i.qty * i.unit_price, 0);
  const vat = Math.round(net * VAT);
  return { net, vat, gross: net + vat };
}

export function dashboard(d: Db, month = new Date().toISOString().slice(0, 7)) {
  const sum = (sql: string, ...args: string[]) => (d.prepare(sql).get(...args) as { v: number | null }).v ?? 0;
  const itemsOf = "(select sum(qty * unit_price) from order_items i where i.order_id = o.id)";
  return {
    paidThisMonth: sum(`select sum(${itemsOf}) as v from orders o where status = 'paid' and substr(paid_at, 1, 7) = ?`, month),
    unpaid: sum(`select sum(${itemsOf}) as v from orders o where status in ('ready', 'delivered')`),
    open: d.prepare("select status, count(*) as n from orders where status in ('new', 'in_work', 'ready') group by status").all() as { status: Status; n: number }[],
    overdue: (d.prepare(`${ORDER_SELECT} where o.status in ('new', 'in_work') and o.due_date < date('now') order by o.due_date`).all() as never) as Order[],
    byMonth: d.prepare(`select substr(paid_at, 1, 7) as month, sum(${itemsOf}) as v from orders o where status = 'paid' group by month order by month desc limit 6`).all() as { month: string; v: number }[],
  };
}

export const lei = (bani: number) =>
  (bani / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\./g, " ") + " lei";
