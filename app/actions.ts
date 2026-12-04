"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { passwordMatches, requireStaff, signIn, signOut } from "@/lib/auth.ts";
import { db } from "@/lib/db.ts";
import { createOrderForm, saveClientForm, setStatusForm, str } from "@/lib/forms.ts";
import { getDict, getLang } from "@/lib/i18n.ts";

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
  if (!str(form, "name")) return;
  const id = saveClientForm(db(), form);
  if (!id) return;
  revalidatePath("/clients");
  redirect(`/clients/${id}`);
}

export async function createOrderAction(_: string | null, form: FormData): Promise<string | null> {
  await requireStaff();
  const { t } = await getDict();
  const id = createOrderForm(db(), form, t);
  if (typeof id === "string") return id;
  revalidatePath("/orders");
  redirect(`/orders/${id}`);
}

export async function setStatusAction(form: FormData) {
  await requireStaff();
  const id = setStatusForm(db(), form);
  revalidatePath(`/orders/${id}`);
  revalidatePath("/");
}
