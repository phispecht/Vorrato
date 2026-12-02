import type { InventoryItem, InventorySection } from '../types/inventory';

// One section per category, sorted by name. Items keep their order within a section.
export function groupByCategory(items: InventoryItem[]): InventorySection[] {
  const categories = [...new Set(items.map((item) => item.category))].sort();
  return categories.map((category) => ({
    title: category,
    data: items.filter((item) => item.category === category),
  }));
}
