import type { InventoryItem } from '../../types/inventory';
import { groupByCategory } from '../groupByCategory';

function item(name: string, category: string): InventoryItem {
  return { id: name, name, category, quantity: 1, unit: 'pcs', updatedAt: '', deletedAt: null };
}

describe('groupByCategory', () => {
  const milk = item('Milk', 'Dairy');
  const apples = item('Apples', 'Fruit');
  const butter = item('Butter', 'Dairy');

  it('puts items of the same category into one section', () => {
    expect(groupByCategory([milk, apples, butter])).toEqual([
      { title: 'Dairy', data: [milk, butter] },
      { title: 'Fruit', data: [apples] },
    ]);
  });

  it('sorts the sections alphabetically', () => {
    const titles = groupByCategory([apples, milk]).map((section) => section.title);
    expect(titles).toEqual(['Dairy', 'Fruit']);
  });

  it('keeps the order of the items within a section', () => {
    expect(groupByCategory([butter, milk])[0].data).toEqual([butter, milk]);
  });

  it('returns no sections for an empty list', () => {
    expect(groupByCategory([])).toEqual([]);
  });
});
