# Litera CRM

A small CRM for a print shop: clients, orders that move from *new* to *paid*, invoices as PDF, and a
dashboard with this month's income, unpaid work and late orders.

**Live demo:** [nichitaob.github.io/mini-crm-nextjs](https://nichitaob.github.io/mini-crm-nextjs/) (the same screens and SQL running in your browser on sample data: add a client, create an order, move it to paid, download the invoice PDF).

![Dashboard](docs/dashboard-en.png)

## Features

- **Clients**: search by name, company, phone or IDNO; order history and total paid per client.
- **Orders**: line items with quantity and price, ready-made rows for the shop's usual jobs, due date,
  live totals. Numbers run per year (`LT-2026-0001`) and are assigned inside a write transaction, so two
  people saving at once can't get the same number.
- **Status flow**: new → in work → ready → delivered → paid (or cancelled); each page only offers the
  next sensible steps, and "paid" stamps the payment date.
- **Invoice PDF** with the seller's and buyer's details, VAT and totals, Romanian letters embedded
  ([sample](docs/factura-exemplu.pdf)).
- **Dashboard**: income this month, money waiting for payment, open work by status, late orders, income
  for the last six months.
- **English and Romanian**: the interface and the invoice PDF follow the language chosen in the sidebar (first visit: the browser's language).
- Staff login with one shared password (`CRM_PASSWORD`), signed cookie, the PDF route checks it too.

Money is stored as whole bani (integers), never floats; VAT is rounded once on the total.

## Stack

Next.js (App Router, server components and server actions), React, TypeScript, SQLite through Node's
built-in `node:sqlite`, PDFKit. No ORM and no external services; one process and one database file.

## Run

Node 24+.

```
npm install
npm run seed       # six months of demo data in data/crm.db
npm run build && CRM_DEMO=1 npm start      # local demo: http://localhost:3000, password "litera"
# on a real server set CRM_PASSWORD; without it the app refuses to start in production
```

`npm run dev` for development, `npm test` for the data layer (numbering, money, empty orders, payment date),
`npm run typecheck`.

| New order | Order |
|---|---|
| ![](docs/comanda-noua.png) | ![](docs/comanda.png) |
