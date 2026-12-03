import assert from "node:assert/strict";
import { test } from "node:test";

import { createOrder, getItems, getOrder, lei, nextNumber, openDb, saveClient, setStatus, totals } from "../lib/db.ts";

const fresh = () => {
  const d = openDb(":memory:");
  const c = saveClient(d, { name: "Ion Ceban", company: "Boabe SRL" });
  return { d, c };
};

test("invoice numbers run per year and never repeat", () => {
  const { d, c } = fresh();
  const year = new Date().getFullYear();
  assert.equal(nextNumber(d), `LT-${year}-0001`);
  createOrder(d, c, [{ description: "Flyere", qty: 100, unit_price: 110 }], null);
  createOrder(d, c, [{ description: "Banner", qty: 1, unit_price: 69000 }], null);
  assert.equal(nextNumber(d), `LT-${year}-0003`);
});

test("money is whole bani; VAT is rounded once on the total", () => {
  const t = totals([{ description: "a", qty: 3, unit_price: 333 }, { description: "b", qty: 1, unit_price: 1 }]);
  assert.deepEqual(t, { net: 1000, vat: 200, gross: 1200 });
  assert.equal(lei(123456), "1 234,56 lei");
});

test("empty rows are dropped and an order with no rows is refused without leaving anything behind", () => {
  const { d, c } = fresh();
  const id = createOrder(d, c, [{ description: "Cărți de vizită", qty: 1, unit_price: 45000 }, { description: "  ", qty: 1, unit_price: 0 }], "2026-12-10");
  assert.equal(getItems(d, id).length, 1);
  assert.throws(() => createOrder(d, c, [{ description: "", qty: 1, unit_price: 5 }], null), /at least one line/);
  assert.equal((d.prepare("select count(*) as n from orders").get() as { n: number }).n, 1);
});

test("marking an order paid stamps the date", () => {
  const { d, c } = fresh();
  const id = createOrder(d, c, [{ description: "Afiș", qty: 2, unit_price: 3500 }], null);
  setStatus(d, id, "paid");
  const o = getOrder(d, id)!;
  assert.equal(o.status, "paid");
  assert.equal(o.paid_at, new Date().toISOString().slice(0, 10));
  assert.equal(o.total, 7000);
});
