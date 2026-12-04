import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";

import { SCHEMA, type Db, type SqlValue } from "@/lib/queries.ts";
import { seedSampleData } from "@/lib/sample-data.ts";

const key = "litera-crm-demo-db-v1";

function adapt(database: Database): Db {
  function read(sql: string, params: SqlValue[], first: boolean) {
    const statement = database.prepare(sql);
    try {
      const rows: Record<string, unknown>[] = [];
      statement.bind(params);
      while (statement.step()) {
        rows.push(statement.getAsObject());
        if (first) break;
      }
      return rows;
    } finally {
      statement.free();
    }
  }

  return {
    exec: (sql) => { database.run(sql); },
    prepare: (sql) => ({
      all: (...params) => read(sql, params, false),
      get: (...params) => read(sql, params, true)[0],
      run: (...params) => {
        database.run(sql, params);
        const [row] = read("select last_insert_rowid() as id", [], true);
        return { lastInsertRowid: Number(row.id) };
      },
    }),
  };
}

function load(SQL: SqlJsStatic, saved: string | null) {
  const database = new SQL.Database(saved === null ? undefined : Uint8Array.from(atob(saved), (char) => char.charCodeAt(0)));
  try {
    database.run("pragma foreign_keys = on;");
    database.run(SCHEMA);
    if (saved === null) seedSampleData(adapt(database));
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

function save(database: Database) {
  localStorage.setItem(key, btoa(Array.from(database.export(), (byte) => String.fromCharCode(byte)).join("")));
}

export async function openDemo() {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  let current = await navigator.locks.request(key, () => {
    const saved = localStorage.getItem(key);
    const database = load(SQL, saved);
    try {
      if (saved === null) save(database);
      return database;
    } catch (error) {
      database.close();
      throw error;
    }
  });

  function replace(database: Database) {
    current.close();
    current = database;
  }

  function write<T>(change: (database: Db) => T, reset = false) {
    return navigator.locks.request(key, () => {
      const database = load(SQL, reset ? null : localStorage.getItem(key));
      try {
        const result = change(adapt(database));
        save(database);
        replace(database);
        return result;
      } catch (error) {
        database.close();
        throw error;
      }
    });
  }

  return {
    get database() { return adapt(current); },
    write,
    reset: () => write(() => {}, true),
    sync(event: StorageEvent) {
      if (event.storageArea !== localStorage || (event.key !== null && event.key !== key)) return false;
      replace(load(SQL, localStorage.getItem(key)));
      return true;
    },
  };
}

export type DemoStore = Awaited<ReturnType<typeof openDemo>>;
