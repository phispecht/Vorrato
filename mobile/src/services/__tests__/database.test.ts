import { testItems } from '../../data/testItems';
import { getItems, setUpDatabase } from '../database';
import { createTestDatabase } from './testDatabase';

// expo-crypto is native phone code, so Node's UUID generator stands in for it.
jest.mock('expo-crypto', () => ({
  randomUUID: () => jest.requireActual('node:crypto').randomUUID(),
}));

describe('setUpDatabase', () => {
  it('fills a new database with the test items', async () => {
    const db = createTestDatabase();
    await setUpDatabase(db);

    const names = (await getItems(db)).map((item) => item.name);
    expect(names.sort()).toEqual(testItems.map((item) => item.name).sort());
  });

  it('does not add the items again on the next start', async () => {
    const db = createTestDatabase();
    await setUpDatabase(db);
    await setUpDatabase(db);

    expect(await getItems(db)).toHaveLength(testItems.length);
  });

  it('gives every item a unique UUID and a last-changed time', async () => {
    const db = createTestDatabase();
    await setUpDatabase(db);
    const items = await getItems(db);

    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    for (const item of items) {
      expect(item.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/);
      expect(new Date(item.updatedAt).toISOString()).toBe(item.updatedAt);
    }
  });

  it('leaves nothing behind when it fails, and can run again', async () => {
    const db = createTestDatabase();
    const failingInsert = jest.spyOn(db, 'runAsync').mockRejectedValueOnce(new Error('disk full'));

    await expect(setUpDatabase(db)).rejects.toThrow('disk full');
    await expect(getItems(db)).rejects.toThrow('no such table');

    failingInsert.mockRestore();
    await setUpDatabase(db);
    expect(await getItems(db)).toHaveLength(testItems.length);
  });
});

describe('getItems', () => {
  it('leaves out items marked as removed', async () => {
    const db = createTestDatabase();
    await setUpDatabase(db);
    await db.runAsync('UPDATE items SET deleted_at = ? WHERE name = ?', [
      new Date().toISOString(),
      'Milk',
    ]);

    const items = await getItems(db);
    expect(items).toHaveLength(testItems.length - 1);
    expect(items.map((item) => item.name)).not.toContain('Milk');
  });

  it('returns items sorted by name, with all fields mapped', async () => {
    const db = createTestDatabase();
    await setUpDatabase(db);
    const items = await getItems(db);

    const names = items.map((item) => item.name);
    expect(names).toEqual([...names].sort());
    expect(items.find((item) => item.name === 'Milk')).toEqual({
      id: expect.any(String),
      name: 'Milk',
      quantity: 1,
      unit: 'l',
      category: 'Dairy',
      updatedAt: expect.any(String),
      deletedAt: null,
    });
  });
});
