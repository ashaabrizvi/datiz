// Minimal types for Node's built in SQLite (Node 22.5+). @types/node 20 does not ship them.
declare module 'node:sqlite' {
  export class StatementSync {
    all(...params: unknown[]): unknown[]
    setReturnArrays?(enabled: boolean): void
  }
  export class DatabaseSync {
    constructor(path: string)
    exec(sql: string): void
    prepare(sql: string): StatementSync
    close(): void
  }
}
