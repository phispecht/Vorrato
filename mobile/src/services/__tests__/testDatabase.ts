/// <reference types="node" />
// Gives Node's built-in SQLite the expo-sqlite methods that database.ts uses,
// so the real SQL runs in tests. The database lives in memory only.
import type { SQLiteDatabase } from 'expo-sqlite';
import { DatabaseSync } from 'node:sqlite';

type Params = (string | number | null)[];

export function createTestDatabase() {
  const sqlite = new DatabaseSync(':memory:');

  const adapter = {
    async execAsync(sql: string) {
      sqlite.exec(sql);
    },
    async runAsync(sql: string, params: Params = []) {
      sqlite.prepare(sql).run(...params);
    },
    async getFirstAsync(sql: string, params: Params = []) {
      return sqlite.prepare(sql).get(...params) ?? null;
    },
    async getAllAsync(sql: string, params: Params = []) {
      return sqlite.prepare(sql).all(...params);
    },
    async withTransactionAsync(task: () => Promise<void>) {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };

  // Only part of SQLiteDatabase is implemented, hence the cast.
  return adapter as unknown as SQLiteDatabase;
}
