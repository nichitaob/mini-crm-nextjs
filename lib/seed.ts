// Six months of sample work: clients, orders in every state, payments spread over months.
// Run: npm run seed (deletes and recreates data/crm.db)

import { rmSync } from "node:fs";

import { openDb } from "./db.ts";
import { seedSampleData } from "./sample-data.ts";

rmSync("data/crm.db", { force: true });
rmSync("data/crm.db-wal", { force: true });
rmSync("data/crm.db-shm", { force: true });
const d = openDb("data/crm.db");

seedSampleData(d);
console.log("demo data ready: data/crm.db");
