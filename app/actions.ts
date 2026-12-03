"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { passwordMatches, requireStaff, signIn, signOut } from "@/lib/auth.ts";
import { createOrder, db, EmptyOrder, saveClient, setStatus, STATUSES, type Item, type Status } from "@/lib/db.ts";
import { getDict, getLang } from "@/lib/i18n.ts";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function login(_: string | null, form: FormData): Promise<string | null> {
  if (!passwordMatches(str(form, "password"))) return (await getDict()).t.login.wrong;
  await signIn();
  redirect("/");
}

export async function logout() {
  await signOut();
  redirect("/login");
}

export async function switchLang() {
  const next = (await getLang()) === "ro" ? "en" : "ro";
  (await cookies()).set("lang", next, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

export async function saveClientAction(form: FormData) {
  await requireStaff();
  const name = str(form, "name");
  if (!name) return;
  const id = saveClient(db(), {
    id: Number(form.get("id")) || undefined,
    name,
    company: str(form, "company"),
    idno: str(form, "idno"),
    phone: str(form, "phone"),
    email: str(form, "email"),
    notes: str(form, "notes"),
  });
  revalidatePath("/clients");
  redirect(`/clients/${id}`);
}

export async function createOrderAction(_: string | null, form: FormData): Promise<string | null> {
  await requireStaff();
  const { t } = await getDict();
  const clientId = Number(form.get("client_id"));
  const descriptions = form.getAll("description").map(String);
  const qtys = form.getAll("qty").map(Number);
  const prices = form.getAll("price").map((p) => Math.round(Number(String(p).replace(",", ".")) * 100));
  const items: Item[] = descriptions.map((description, i) => ({ description, qty: qtys[i], unit_price: prices[i] }));
  if (items.some((i) => i.description && (!Number.isFinite(i.qty) || !Number.isFinite(i.unit_price)))) return t.newOrder.checkNumbers;
  let id: number;
  try {
    id = createOrder(db(), clientId, items, str(form, "due_date") || null);
  } catch (e) {
    return e instanceof EmptyOrder ? t.newOrder.atLeastOne : t.newOrder.notSaved;
  }
  revalidatePath("/orders");
  redirect(`/orders/${id}`);
}

export async function setStatusAction(form: FormData) {
  await requireStaff();
  const id = Number(form.get("id"));
  const status = String(form.get("status")) as Status;
  if (STATUSES.some((s) => s.id === status)) setStatus(db(), id, status);
  revalidatePath(`/orders/${id}`);
  revalidatePath("/");
}
