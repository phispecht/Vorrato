import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import { testItems } from '../data/testItems';
import type { InventoryItem } from '../types/inventory';

// Runs when the app opens the database. SQLite stores a version number in the file
// (user_version, 0 for a new database), so the setup below happens only once.
export async function setUpDatabase(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (row && row.user_version >= 1) {
    return;
  }

  // All or nothing: if one statement fails, none of them are kept.
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE items (
        id         TEXT PRIMARY KEY,
        name       TEXT NOT NULL,
        quantity   REAL NOT NULL,
        unit       TEXT NOT NULL,
        category   TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
    `);

    const now = new Date().toISOString();
    for (const item of testItems) {
      await db.runAsync(
        'INSERT INTO items (id, name, quantity, unit, category, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [randomUUID(), item.name, item.quantity, item.unit, item.category, now],
      );
    }

    await db.execAsync('PRAGMA user_version = 1');
  });
}

// The items that are still at home.
export function getItems(db: SQLiteDatabase) {
  return db.getAllAsync<InventoryItem>(`
    SELECT id, name, quantity, unit, category,
           updated_at AS updatedAt, deleted_at AS deletedAt
    FROM items
    WHERE deleted_at IS NULL
    ORDER BY name
  `);
}
