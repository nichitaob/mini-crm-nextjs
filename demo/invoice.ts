import PDFDocument from "pdfkit";

import regularUrl from "../fonts/Inter-400.ttf?url";
import boldUrl from "../fonts/Inter-600.ttf?url";
import { drawInvoice, invoiceOptions } from "@/lib/invoice-layout.ts";
import type { Client, Item, Order } from "@/lib/queries.ts";
import { dicts, type Lang } from "@/lib/translations.ts";

async function loadFont(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to load invoice font: ${response.status}`);
  return response.arrayBuffer();
}

export async function downloadInvoice(order: Order, client: Client, items: Item[], lang: Lang) {
  const [regular, bold] = await Promise.all([loadFont(regularUrl), loadFont(boldUrl)]);
  const doc = new PDFDocument(invoiceOptions(order, lang));
  doc.registerFont("r", regular);
  doc.registerFont("b", bold);

  const chunks: ArrayBuffer[] = [];
  doc.on("data", (chunk: Uint8Array) => chunks.push(Uint8Array.from(chunk).buffer));
  const done = new Promise<Blob>((resolve, reject) => {
    doc.on("end", () => resolve(new Blob(chunks, { type: "application/pdf" })));
    doc.on("error", reject);
  });
  drawInvoice(doc, order, client, items, lang);
  doc.end();

  const url = URL.createObjectURL(await done);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${dicts[lang].invoice.filename}-${order.number}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
