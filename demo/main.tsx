import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";

import { ClientsView, ClientView, HomeView, NewOrderView, OrdersView, OrderView } from "@/app/views.tsx";
import { createOrderForm, saveClientForm, setStatusForm, str } from "@/lib/forms.ts";
import { getClient, getItems, getOrder } from "@/lib/queries.ts";
import { dicts, type Lang } from "@/lib/translations.ts";

import Link from "./Link.tsx";
import { openDemo, type DemoStore } from "./database.ts";
import "@/app/styles.css";
import "./styles.css";

const langKey = "litera-crm-demo-lang";
const messages = {
  en: {
    banner: "Demo: data lives in your browser.",
    reset: "Reset demo data",
    resetPrompt: "Restore the sample data? Your demo changes will be lost.",
    writeError: "The demo data could not be saved.",
    pdfError: "The invoice could not be downloaded.",
    missing: "Page not found.",
  },
  ro: {
    banner: "Demo: datele sunt salvate în browser.",
    reset: "Resetează datele demo",
    resetPrompt: "Restabilești datele de probă? Modificările tale din demo se vor pierde.",
    writeError: "Datele demo nu au putut fi salvate.",
    pdfError: "Factura nu a putut fi descărcată.",
    missing: "Pagina nu există.",
  },
};

const navigate = (path: string) => { location.hash = path; };
const getRoute = () => location.hash.slice(1) || "/";
function subscribeRoute(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function Demo({ store }: { store: DemoStore }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(langKey);
    if (saved === "ro" || saved === "en") return saved;
    return /^(ro|mo|ru)/i.test(navigator.language) ? "ro" : "en";
  });
  const [error, setError] = useState("");
  const [pdfPending, setPdfPending] = useState(false);
  const [, setRevision] = useState(0);
  const route = useSyncExternalStore(subscribeRoute, getRoute);
  const { pathname, searchParams } = new URL(location.origin + (route.startsWith("/") ? route : "/"));
  const t = dicts[lang];
  const m = messages[lang];
  const database = store.database;
  const props = { database, lang, t };
  const refresh = () => setRevision((n) => n + 1);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    window.scrollTo(0, 0);
    setError("");
  }, [pathname]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      try {
        if (store.sync(event)) setRevision((n) => n + 1);
      } catch {
        setError(messages[lang].writeError);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [store, lang]);

  function switchLang() {
    const next = lang === "ro" ? "en" : "ro";
    localStorage.setItem(langKey, next);
    setLang(next);
  }

  async function reset() {
    if (!window.confirm(m.resetPrompt)) return;
    try {
      await store.reset();
      setError("");
      refresh();
      navigate("/");
    } catch {
      setError(m.writeError);
    }
  }

  async function saveClientAction(form: FormData) {
    try {
      const id = await store.write((d) => saveClientForm(d, form));
      refresh();
      if (id) navigate(`/clients/${id}`);
    } catch {
      setError(m.writeError);
    }
  }

  async function createOrderAction(_: string | null, form: FormData) {
    try {
      const id = await store.write((d) => createOrderForm(d, form, t));
      if (typeof id === "string") return id;
      refresh();
      navigate(`/orders/${id}`);
      return null;
    } catch {
      return m.writeError;
    }
  }

  async function setStatusAction(form: FormData) {
    try {
      await store.write((d) => setStatusForm(d, form));
      refresh();
    } catch {
      setError(m.writeError);
    }
  }

  function page() {
    if (pathname === "/") return <HomeView {...props} />;
    if (pathname === "/clients") {
      const q = searchParams.get("q") ?? "";
      const searchAction = (form: FormData) => navigate(`/clients?q=${encodeURIComponent(str(form, "q"))}`);
      return <ClientsView {...props} q={q} saveClientAction={saveClientAction} searchAction={searchAction} />;
    }
    if (pathname === "/orders") {
      return <OrdersView {...props} status={searchParams.get("status") ?? undefined}
        newOrder={<Link className="button" href="/orders/new">{t.newOrder.title}</Link>} />;
    }
    if (pathname === "/orders/new") {
      return <NewOrderView key={route} {...props} clientId={Number(searchParams.get("client")) || undefined}
        createOrderAction={createOrderAction} />;
    }
    const detail = /^\/(clients|orders)\/(\d+)$/.exec(pathname);
    if (detail?.[1] === "clients") {
      const client = getClient(database, Number(detail[2]));
      if (client) return <ClientView key={client.id} {...props} client={client} saveClientAction={saveClientAction} />;
    }
    if (detail?.[1] === "orders") {
      const order = getOrder(database, Number(detail[2]));
      const client = order && getClient(database, order.client_id);
      if (order && client) {
        const items = getItems(database, order.id);
        const download = async () => {
          setError("");
          setPdfPending(true);
          try {
            const { downloadInvoice } = await import("./invoice.ts");
            await downloadInvoice(order, client, items, lang);
          } catch {
            setError(m.pdfError);
          } finally {
            setPdfPending(false);
          }
        };
        return <OrderView {...props} order={order} items={items} setStatusAction={setStatusAction}
          invoice={<button type="button" disabled={pdfPending} onClick={download}>{t.order.invoice}</button>} />;
      }
    }
    return <h1>{m.missing}</h1>;
  }

  return (
    <div className="shell">
      <nav className="side">
        <Link href="/" className="brand">Litera</Link>
        <Link href="/">{t.nav.home}</Link>
        <Link href="/clients">{t.nav.clients}</Link>
        <Link href="/orders">{t.nav.orders}</Link>
        <div className="side-foot">
          <button className="quiet" onClick={switchLang} aria-label={t.nav.switchLabel}>{t.nav.switchTo}</button>
        </div>
      </nav>
      <main className="main">
        <div className="demo-banner">
          <span>{m.banner}</span>
          <button type="button" className="quiet" onClick={reset}>{m.reset}</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        {page()}
      </main>
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);
openDemo().then(
  (store) => root.render(<Demo store={store} />),
  () => root.render(<main className="main"><p role="alert">Litera CRM could not open the browser database.</p></main>),
);
