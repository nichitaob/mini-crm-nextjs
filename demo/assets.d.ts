declare module "*?url" {
  const url: string;
  export default url;
}

declare module "sql.js" {
  type SqlValue = string | number | null | Uint8Array;

  interface Statement {
    bind(values: SqlValue[]): boolean;
    step(): boolean;
    getAsObject(): Record<string, SqlValue>;
    free(): boolean;
  }

  export interface Database {
    run(sql: string, params?: SqlValue[]): Database;
    prepare(sql: string): Statement;
    export(): Uint8Array;
    close(): void;
  }

  export interface SqlJsStatic {
    Database: new (bytes?: Uint8Array) => Database;
  }

  export default function initSqlJs(options: { locateFile: (file: string) => string }): Promise<SqlJsStatic>;
}
