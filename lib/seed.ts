// Six months of sample work: clients, orders in every state, payments spread over months.
// Run: npm run seed (deletes and recreates data/crm.db)

import { rmSync } from "node:fs";

import { createOrder, openDb, saveClient, setStatus, type Status } from "./db.ts";

rmSync("data/crm.db", { force: true });
rmSync("data/crm.db-wal", { force: true });
rmSync("data/crm.db-shm", { force: true });
const d = openDb("data/crm.db");

const clients = [
  ["Ion Ceban", "Cafeneaua Boabe SRL", "1018600012345"], ["Maria Lungu", "Studio Dentar Zâmbet SRL", "1019600023456"],
  ["Victor Rusu", null, null], ["Elena Popa", "Agenția Nord Imobil SRL", "1017600034567"],
  ["Andrei Moraru", "Auto Service Viteza SRL", "1020600045678"], ["Natalia Gutu", "Grădinița Albinuța", "1016600056789"],
  ["Sergiu Rotari", "Restaurant La Vatră SRL", "1015600067890"], ["Olga Cojocaru", null, null],
].map(([name, company, idno], i) => saveClient(d, { name: name!, company, idno, phone: `+373 69 000 ${String(101 + i).padStart(3, "0")}`, email: null, notes: null }));

const jobs: [string, number, number][] = [
  ["Cărți de vizită, 4+4, 350 g, 100 buc.", 1, 45000], ["Flyere A5, 4+0, 130 g", 1000, 110], ["Meniu A4 laminat", 30, 4500],
  ["Banner PVC 3 × 1 m, cu capse", 1, 69000], ["Autocolant tăiat pe contur", 200, 450], ["Roll-up 85 × 200 cm cu geantă", 2, 120000],
  ["Broșură A5, 16 pagini", 300, 1800], ["Plic DL cu logo", 500, 240], ["Afiș A2, 4+0", 40, 3500], ["Diplomă A4, hârtie texturată", 60, 1200],
];

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

const now = new Date();
for (let back = 170; back >= 0; back -= 4) {
  const day = new Date(now.getTime() - back * 864e5).toISOString().slice(0, 10);
  const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => {
    const [description, qty, price] = pick(jobs);
    return { description, qty, unit_price: price };
  });
  const due = new Date(new Date(day).getTime() + (3 + Math.floor(rnd() * 7)) * 864e5).toISOString().slice(0, 10);
  const id = createOrder(d, pick(clients), items, due);
  d.prepare("update orders set created_at = ? where id = ?").run(day, id);

  // older orders are finished and paid; recent ones are still moving through the shop
  const status: Status = back > 40 ? (rnd() < 0.08 ? "cancelled" : "paid") : pick(["new", "in_work", "in_work", "ready", "delivered", "paid"] as Status[]);
  setStatus(d, id, status);
  if (status === "paid") d.prepare("update orders set paid_at = ? where id = ?").run(due, id);
}
console.log("demo data ready: data/crm.db");
