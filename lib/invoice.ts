// Invoice PDF. Fonts are embedded TTFs so Romanian letters (ă, î, ș, ț) print correctly.

import { join } from "node:path";

import PDFDocument from "pdfkit";

import type { Client, Item, Order } from "./db.ts";
import { DEFAULT_SELLER, drawInvoice, invoiceOptions } from "./invoice-layout.ts";
import type { Lang } from "./i18n.ts";

export const SELLER = {
  ...DEFAULT_SELLER,
  iban: process.env.SELLER_IBAN ?? "",
  bank: process.env.SELLER_BANK ?? "",
};

const FONT = (w: 400 | 600) => join(process.cwd(), "fonts", `Inter-${w}.ttf`);

export function invoicePdf(order: Order, client: Client, items: Item[], lang: Lang = "ro"): Promise<Buffer> {
  const doc = new PDFDocument(invoiceOptions(order, lang, SELLER));
  doc.registerFont("r", FONT(400));
  doc.registerFont("b", FONT(600));
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  drawInvoice(doc, order, client, items, lang, SELLER);
  doc.end();
  return done;
}
