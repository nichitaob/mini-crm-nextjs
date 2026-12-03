// One shared password for the shop's staff, kept in CRM_PASSWORD. The cookie holds an HMAC of a fixed
// string, so it can't be forged without the password and changes when the password changes.

import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "crm";

// Without CRM_PASSWORD only a local demo may start (password "litera"); a production server refuses to run
// with the public demo password.
function password(): string {
  const p = process.env.CRM_PASSWORD;
  if (p) return p;
  if (process.env.NODE_ENV === "production" && process.env.CRM_DEMO !== "1") {
    throw new Error("CRM_PASSWORD is not set. Set it in .env (or CRM_DEMO=1 for a local demo).");
  }
  return "litera";
}

const sign = () => createHmac("sha256", password()).update("staff-session").digest("hex");

export function passwordMatches(input: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(password());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function signIn() {
  (await cookies()).set(COOKIE, sign(), { httpOnly: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

export async function isSignedIn(): Promise<boolean> {
  return (await cookies()).get(COOKIE)?.value === sign();
}

export async function requireStaff() {
  if (!(await isSignedIn())) redirect("/login");
}
