import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { isSignedIn } from "@/lib/auth.ts";
import { getDict } from "@/lib/i18n.ts";

import { logout, switchLang } from "./actions.ts";
import "./styles.css";

export const metadata: Metadata = { title: "Litera CRM" };

export default async function Layout({ children }: { children: ReactNode }) {
  const staff = await isSignedIn();
  const { lang, t } = await getDict();
  return (
    <html lang={lang}>
      <body>
        {staff ? (
          <div className="shell">
            <nav className="side">
              <Link href="/" className="brand">Litera</Link>
              <Link href="/">{t.nav.home}</Link>
              <Link href="/clients">{t.nav.clients}</Link>
              <Link href="/orders">{t.nav.orders}</Link>
              <div className="side-foot">
                <form action={switchLang}><button className="quiet" aria-label={t.nav.switchLabel}>{t.nav.switchTo}</button></form>
                <form action={logout}><button className="quiet">{t.nav.logout}</button></form>
              </div>
            </nav>
            <main className="main">{children}</main>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
