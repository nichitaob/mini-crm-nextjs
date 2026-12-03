// Interface language: Romanian or English, chosen per user with a cookie (Accept-Language the first time).
import type { Status } from "./db.ts";

export type Lang = "ro" | "en";

const ro = {
  nav: { home: "Panou", clients: "Clienți", orders: "Comenzi", logout: "Ieșire", switchTo: "EN", switchLabel: "Switch to English" },
  status: { new: "Nouă", in_work: "În lucru", ready: "Gata", delivered: "Livrată", paid: "Achitată", cancelled: "Anulată" } as Record<Status, string>,
  statusAction: { new: "Redeschide", in_work: "În lucru", ready: "Gata", delivered: "Livrată", paid: "Achitată", cancelled: "Anulează" } as Record<Status, string>,
  home: {
    title: "Panou", paidMonth: "Încasat luna asta", unpaid: "De încasat (gata sau livrate)", byMonth: "Încasări pe luni",
    byMonthLabel: "Încasări pe ultimele luni", overdue: "Întârziate", nothingLate: "Nimic întârziat.", due: "termen", recent: "Ultimele comenzi",
    months: ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "noi", "dec"],
  },
  table: { no: "Nr", client: "Client", due: "Termen", status: "Stare", net: "Sumă fără TVA", late: "întârziată", empty: "Nicio comandă încă." },
  clients: {
    title: "Clienți", search: "Nume, firmă, telefon, IDNO", searchLabel: "Caută", phone: "Telefon", orders: "Comenzi", paid: "Achitat total",
    none: "Niciun client găsit.", new: "Client nou", name: "Nume și prenume", company: "Firma", idno: "IDNO", idnoHint: "13 cifre",
    email: "E-mail", notes: "Note", save: "Salvează", newOrder: "Comandă nouă", data: "Date", since: "Client din",
  },
  orders: { title: "Comenzi", all: "Toate", filter: "Filtru după stare" },
  order: {
    title: "Comanda", invoice: "Factura PDF", created: "creată", due: "termen", paidOn: "achitată", item: "Denumire", qty: "Cant.",
    price: "Preț", sum: "Sumă", net: "Fără TVA", vat: "TVA", total: "Total", moveTo: "Mută în:",
  },
  newOrder: {
    title: "Comandă nouă", item: "Denumire", qty: "Cant.", quantity: "Cantitate", amount: "Sumă", client: "Client", pick: "— alege —", due: "Termen", priceLei: "Preț, lei", deleteRow: "Șterge rândul",
    emptyRow: "+ rând gol", net: "Fără TVA", gross: "cu TVA", create: "Creează comanda", saving: "Se salvează…",
    checkNumbers: "Verifică cantitățile și prețurile.", notSaved: "Comanda nu s-a salvat.", atLeastOne: "Comanda trebuie să aibă cel puțin un rând.",
    presets: [["Cărți de vizită, 4+4, 350 g, 100 buc.", "1", "450"], ["Flyere A5, 4+0, 130 g", "500", "1.20"], ["Banner PVC 3 × 1 m, cu capse", "1", "690"], ["Autocolant tăiat pe contur", "50", "6.50"]],
  },
  login: { password: "Parola", enter: "Intră", wrong: "Parolă greșită.", hint: "Parola implicită e „litera”; se schimbă din CRM_PASSWORD." },
  invoice: {
    title: "Factură", of: "din", payBy: "de achitat până la", seller: "Furnizor", buyer: "Cumpărător", contact: "Persoana de contact",
    cols: ["Nr", "Denumire", "Cant.", "Preț", "Suma"], net: "Total fără TVA", vat: "TVA", total: "Total de plată", filename: "factura",
  },
  money: { cur: "lei", locale: "ro-RO" },
};

export type Dict = typeof ro;

const en: Dict = {
  nav: { home: "Dashboard", clients: "Clients", orders: "Orders", logout: "Sign out", switchTo: "RO", switchLabel: "Schimbă în română" },
  status: { new: "New", in_work: "In progress", ready: "Ready", delivered: "Delivered", paid: "Paid", cancelled: "Cancelled" },
  statusAction: { new: "Reopen", in_work: "Start work", ready: "Mark ready", delivered: "Delivered", paid: "Mark paid", cancelled: "Cancel" },
  home: {
    title: "Dashboard", paidMonth: "Paid this month", unpaid: "Waiting for payment", byMonth: "Income by month",
    byMonthLabel: "Income over the last months", overdue: "Overdue", nothingLate: "Nothing overdue.", due: "due", recent: "Latest orders",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  table: { no: "No.", client: "Client", due: "Due", status: "Status", net: "Amount excl. VAT", late: "overdue", empty: "No orders yet." },
  clients: {
    title: "Clients", search: "Name, company, phone, company ID", searchLabel: "Search", phone: "Phone", orders: "Orders", paid: "Total paid",
    none: "No clients found.", new: "New client", name: "Full name", company: "Company", idno: "Company ID (IDNO)", idnoHint: "13 digits",
    email: "E-mail", notes: "Notes", save: "Save", newOrder: "New order", data: "Details", since: "Client since",
  },
  orders: { title: "Orders", all: "All", filter: "Filter by status" },
  order: {
    title: "Order", invoice: "Invoice PDF", created: "created", due: "due", paidOn: "paid", item: "Item", qty: "Qty",
    price: "Price", sum: "Amount", net: "Excl. VAT", vat: "VAT", total: "Total", moveTo: "Move to:",
  },
  newOrder: {
    title: "New order", item: "Item", qty: "Qty", quantity: "Quantity", amount: "Amount", client: "Client", pick: "— choose —", due: "Due date", priceLei: "Price, lei", deleteRow: "Delete row",
    emptyRow: "+ empty row", net: "Excl. VAT", gross: "incl. VAT", create: "Create order", saving: "Saving…",
    checkNumbers: "Check the quantities and prices.", notSaved: "The order wasn't saved.", atLeastOne: "An order needs at least one line.",
    presets: [["Business cards, 4+4, 350 gsm, 100 pcs", "1", "450"], ["A5 flyers, 4+0, 130 gsm", "500", "1.20"], ["PVC banner 3 × 1 m with eyelets", "1", "690"], ["Contour-cut stickers", "50", "6.50"]],
  },
  login: { password: "Password", enter: "Sign in", wrong: "Wrong password.", hint: "The default password is “litera”; change it with CRM_PASSWORD." },
  invoice: {
    title: "Invoice", of: "dated", payBy: "due by", seller: "Seller", buyer: "Buyer", contact: "Contact person",
    cols: ["No.", "Item", "Qty", "Price", "Amount"], net: "Total excl. VAT", vat: "VAT", total: "Total due", filename: "invoice",
  },
  money: { cur: "lei", locale: "en-GB" },
};

export const dicts: Record<Lang, Dict> = { ro, en };

/** Language for this request: the cookie if set, else the browser's preference. Server-only. */
export async function getLang(): Promise<Lang> {
  const { cookies, headers } = await import("next/headers");
  const c = (await cookies()).get("lang")?.value;
  if (c === "ro" || c === "en") return c;
  const accept = (await headers()).get("accept-language") ?? "";
  return /^(ro|mo|ru)/i.test(accept) ? "ro" : "en";
}

export async function getDict(): Promise<{ lang: Lang; t: Dict }> {
  const lang = await getLang();
  return { lang, t: dicts[lang] };
}

export const money = (bani: number, lang: Lang) =>
  lang === "ro"
    ? (bani / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\./g, " ") + " lei"
    : (bani / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " lei";

export const date = (iso: string | null, lang: Lang) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return lang === "ro" ? `${d}.${m}.${y}` : `${d}/${m}/${y}`;
};
