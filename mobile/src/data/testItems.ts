import type { NewInventoryItem } from '../types/inventory';

// Test data, written into the database when it is first created.
export const testItems: NewInventoryItem[] = [
  { name: 'Milk', quantity: 1, unit: 'l', category: 'Dairy' },
  { name: 'Yogurt', quantity: 4, unit: 'pcs', category: 'Dairy' },
  { name: 'Butter', quantity: 250, unit: 'g', category: 'Dairy' },
  { name: 'Eggs', quantity: 6, unit: 'pcs', category: 'Eggs' },
  { name: 'Apples', quantity: 5, unit: 'pcs', category: 'Fruit' },
  { name: 'Bananas', quantity: 3, unit: 'pcs', category: 'Fruit' },
  { name: 'Pasta', quantity: 500, unit: 'g', category: 'Pantry' },
  { name: 'Rice', quantity: 1, unit: 'kg', category: 'Pantry' },
  { name: 'Canned tomatoes', quantity: 2, unit: 'pcs', category: 'Pantry' },
  { name: 'Carrots', quantity: 500, unit: 'g', category: 'Vegetables' },
  { name: 'Tomatoes', quantity: 6, unit: 'pcs', category: 'Vegetables' },
  { name: 'Cucumber', quantity: 1, unit: 'pcs', category: 'Vegetables' },
];
