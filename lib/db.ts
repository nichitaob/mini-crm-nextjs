import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import { SCHEMA } from "./queries.ts";

export * from "./queries.ts";

export function openDb(path = process.env.CRM_DB ?? "data/crm.db") {
  if (path !== ":memory:") mkdirSync("data", { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("pragma foreign_keys = on; pragma journal_mode = wal;");
  db.exec(SCHEMA);
  return db;
}

type ServerDb = ReturnType<typeof openDb>;

// one connection per server process (Next.js reloads modules in dev, so keep it on globalThis)
const g = globalThis as unknown as { __crm?: ServerDb };
export const db = (): ServerDb => (g.__crm ??= openDb());
