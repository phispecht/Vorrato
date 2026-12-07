import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import { DEFAULT_CATEGORY } from '../constants/units';
import { testItems } from '../data/testItems';
import type { InventoryItem, NewInventoryItem } from '../types/inventory';
import { convertQuantity } from '../utils/quantity';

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

    for (const item of testItems) {
      await insertItem(db, item);
    }

    await db.execAsync('PRAGMA user_version = 1');
  });
}

async function insertItem(db: SQLiteDatabase, item: NewInventoryItem) {
  await db.runAsync(
    'INSERT INTO items (id, name, quantity, unit, category, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [randomUUID(), item.name, item.quantity, item.unit, item.category, new Date().toISOString()],
  );
}

// Compared here rather than in SQL: SQLite's lower() leaves letters such as Ä unchanged.
function sameText(a: string, b: string) {
  return a.toLocaleLowerCase() === b.toLocaleLowerCase();
}

// Adds the quantity to an item with the same name and a compatible unit,
// which keeps its unit and category. Otherwise creates a new item.
export async function addItem(db: SQLiteDatabase, item: NewInventoryItem) {
  const name = item.name.trim();
  const category = item.category.trim() || DEFAULT_CATEGORY;

  await db.withTransactionAsync(async () => {
    const items = await getItems(db);

    for (const existing of items) {
      const added = convertQuantity(item.quantity, item.unit, existing.unit);
      if (sameText(existing.name, name) && added !== null) {
        // Rounding hides floating point noise such as 0.1 + 0.2.
        const total = Math.round((existing.quantity + added) * 1e6) / 1e6;
        await db.runAsync('UPDATE items SET quantity = ?, updated_at = ? WHERE id = ?', [
          total,
          new Date().toISOString(),
          existing.id,
        ]);
        return;
      }
    }

    const knownCategory = items.find((other) => sameText(other.category, category))?.category;
    await insertItem(db, { ...item, name, category: knownCategory ?? category });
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
