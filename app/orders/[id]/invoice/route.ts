import { isSignedIn } from "@/lib/auth.ts";
import { db, getClient, getItems, getOrder } from "@/lib/db.ts";
import { dicts, getLang } from "@/lib/i18n.ts";
import { invoicePdf } from "@/lib/invoice.ts";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isSignedIn())) return new Response("Neautorizat", { status: 401 });
  const id = Number((await params).id);
  const order = getOrder(db(), id);
  const client = order && getClient(db(), order.client_id);
  if (!order || !client) return new Response("Nu există", { status: 404 });

  const lang = await getLang();
  const pdf = await invoicePdf(order, client, getItems(db(), id), lang);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${dicts[lang].invoice.filename}-${order.number}.pdf"`,
    },
  });
}
