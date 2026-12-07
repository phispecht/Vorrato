import { testItems } from '../../data/testItems';
import { addItem, getItems, setUpDatabase } from '../database';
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

describe('addItem', () => {
  // The test data contains Milk (1 l, Dairy) and Eggs (6 pcs).
  async function setUp() {
    const db = createTestDatabase();
    await setUpDatabase(db);
    return db;
  }
  const named = async (db: Awaited<ReturnType<typeof setUp>>, name: string) =>
    (await getItems(db)).filter((item) => item.name === name);

  it('stores a new item with trimmed texts', async () => {
    const db = await setUp();
    await addItem(db, { name: '  Cheese ', quantity: 200, unit: 'g', category: ' Deli ' });

    expect(await named(db, 'Cheese')).toEqual([
      expect.objectContaining({ quantity: 200, unit: 'g', category: 'Deli', deletedAt: null }),
    ]);
  });

  it('uses "Other" when the category is empty', async () => {
    const db = await setUp();
    await addItem(db, { name: 'Foil', quantity: 1, unit: 'pcs', category: '  ' });

    expect((await named(db, 'Foil'))[0].category).toBe('Other');
  });

  it('reuses the spelling of an existing category', async () => {
    const db = await setUp();
    await addItem(db, { name: 'Cream', quantity: 200, unit: 'ml', category: 'dairy' });

    expect((await named(db, 'Cream'))[0].category).toBe('Dairy');
  });

  it('adds to an item with the same name, converting units and keeping its category', async () => {
    const db = await setUp();
    const [before] = await named(db, 'Milk');
    await db.runAsync('UPDATE items SET updated_at = ? WHERE id = ?', ['2000-01-01', before.id]);

    await addItem(db, { name: ' milk ', quantity: 500, unit: 'ml', category: 'Drinks' });

    const milk = (await getItems(db)).filter((item) => item.name.toLowerCase() === 'milk');
    expect(milk).toEqual([
      expect.objectContaining({ id: before.id, quantity: 1.5, unit: 'l', category: 'Dairy' }),
    ]);
    expect(milk[0].updatedAt).not.toBe('2000-01-01');
  });

  it('matches names with umlauts regardless of capitals', async () => {
    const db = await setUp();
    await addItem(db, { name: 'Äpfel', quantity: 0.1, unit: 'kg', category: '' });
    await addItem(db, { name: 'äpfel', quantity: 0.2, unit: 'kg', category: '' });

    expect(await named(db, 'Äpfel')).toEqual([expect.objectContaining({ quantity: 0.3 })]);
  });

  it('keeps items with incompatible units apart', async () => {
    const db = await setUp();
    await addItem(db, { name: 'Milk', quantity: 2, unit: 'pcs', category: 'Dairy' });

    expect(await named(db, 'Milk')).toHaveLength(2);
  });

  it('does not add to a removed item', async () => {
    const db = await setUp();
    await db.runAsync('UPDATE items SET deleted_at = ? WHERE name = ?', ['2026-01-01', 'Milk']);
    await addItem(db, { name: 'Milk', quantity: 1, unit: 'l', category: 'Dairy' });

    expect(await named(db, 'Milk')).toEqual([expect.objectContaining({ quantity: 1 })]);
  });

  it('changes nothing when saving fails', async () => {
    const db = await setUp();
    const before = await getItems(db);
    jest.spyOn(db, 'runAsync').mockRejectedValueOnce(new Error('disk full'));

    await expect(
      addItem(db, { name: 'Cheese', quantity: 1, unit: 'pcs', category: 'Dairy' }),
    ).rejects.toThrow('disk full');
    expect(await getItems(db)).toEqual(before);
  });
});
