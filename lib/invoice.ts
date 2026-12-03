// Invoice PDF. Fonts are embedded TTFs so Romanian letters (ă, î, ș, ț) print correctly.

import { join } from "node:path";

import PDFDocument from "pdfkit";

import { totals, VAT, type Client, type Item, type Order } from "./db.ts";
import { date, dicts, money, type Lang } from "./i18n.ts";

export const SELLER = {
  name: "Tipografia Litera SRL",
  idno: "1000000000000",
  // the shop fills in its own bank details; an empty IBAN hides the line
  iban: process.env.SELLER_IBAN ?? "",
  bank: process.env.SELLER_BANK ?? "",
  address: "str. Uzinelor 1, Chișinău",
  phone: "+373 22 000 000",
};

const FONT = (w: 400 | 600) => join(process.cwd(), "fonts", `Inter-${w}.ttf`);

export function invoicePdf(order: Order, client: Client, items: Item[], lang: Lang = "ro"): Promise<Buffer> {
  const t = dicts[lang].invoice;
  const lei = (b: number) => money(b, lang);
  const num = (b: number) => lei(b).replace(" lei", "");
  const fmtDate = (iso: string) => date(iso, lang);
  const doc = new PDFDocument({ size: "A4", margin: 50, info: { Title: `${t.title} ${order.number}`, Author: SELLER.name } });
  doc.registerFont("r", FONT(400));
  doc.registerFont("b", FONT(600));
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  const left = 50;
  const right = doc.page.width - 50;
  const width = right - left;

  doc.font("b").fontSize(20).text(`${t.title} ${order.number}`, left, 50);
  doc.font("r").fontSize(10).fillColor("#555").text(`${t.of} ${fmtDate(order.created_at)}${order.due_date ? `, ${t.payBy} ${fmtDate(order.due_date)}` : ""}`);

  const top = 115;
  const col = width / 2 - 10;
  doc.fillColor("#000").font("b").fontSize(10).text(t.seller, left, top);
  doc.font("r").text([SELLER.name, `IDNO ${SELLER.idno}`, SELLER.address, SELLER.iban ? `${SELLER.bank}, IBAN ${SELLER.iban}` : ""].filter(Boolean).join("\n"), left, top + 15, { width: col });
  doc.font("b").text(t.buyer, left + col + 20, top);
  doc.font("r").text([client.company || client.name, client.idno ? `IDNO ${client.idno}` : "", client.company ? `${t.contact}: ${client.name}` : "", client.phone ?? ""].filter(Boolean).join("\n"), left + col + 20, top + 15, { width: col });

  // items table: [x, width, align] per column
  const cols: [number, number, "left" | "right"][] = [
    [left, 25, "left"], [left + 30, width - 30 - 240, "left"], [right - 230, 50, "right"], [right - 170, 70, "right"], [right - 90, 90, "right"],
  ];
  const row = (cells: string[], yy: number) => cells.forEach((c, i) => doc.text(c, cols[i][0], yy, { width: cols[i][1], align: cols[i][2] }));
  let y = 220;
  doc.rect(left, y - 6, width, 22).fill("#f1efe9").fillColor("#000");
  doc.font("b").fontSize(9);
  row(t.cols, y);
  y += 24;
  doc.font("r");
  items.forEach((it, n) => {
    const h = Math.max(14, doc.heightOfString(it.description, { width: cols[1][1] }));
    if (y + h > doc.page.height - 160) { doc.addPage(); y = 50; }
    row([String(n + 1), it.description, String(it.qty), num(it.unit_price), num(it.qty * it.unit_price)], y);
    y += h + 8;
  });

  const sum = totals(items);
  y += 10;
  const line = (label: string, value: string, bold = false) => {
    doc.font(bold ? "b" : "r").fontSize(bold ? 12 : 10);
    doc.text(label, right - 260, y, { width: 150, align: "right" });
    doc.text(value, right - 110, y, { width: 110, align: "right" });
    y += bold ? 20 : 16;
  };
  line(t.net, lei(sum.net));
  line(`${t.vat} ${VAT * 100}%`, lei(sum.vat));
  line(t.total, lei(sum.gross), true);
  doc.end();
  return done;
}

