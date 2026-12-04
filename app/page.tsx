import { requireStaff } from "@/lib/auth.ts";
import { db } from "@/lib/db.ts";
import { getDict } from "@/lib/i18n.ts";

import { HomeView } from "./views.tsx";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireStaff();
  const { lang, t } = await getDict();
  return <HomeView database={db()} lang={lang} t={t} />;
}
