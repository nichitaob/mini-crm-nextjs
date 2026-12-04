import { dicts, type Dict, type Lang } from "./translations.ts";

export * from "./translations.ts";

/** Language for this request: the cookie if set, else the browser's preference. Server-only. */
export async function getLang(): Promise<Lang> {
  const { cookies, headers } = await import("next/headers");
  const c = (await cookies()).get("lang")?.value;
  if (c === "ro" || c === "en") return c;
  const accept = (await headers()).get("accept-language") ?? "";
  return /^(ro|mo|ru)/i.test(accept) ? "ro" : "en";
}

export async function getDict(): Promise<{ lang: Lang; t: Dict }> {
  const lang = await getLang();
  return { lang, t: dicts[lang] };
}
