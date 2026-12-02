import type { InventoryItem } from '../types/inventory';

// Test data until the items are stored on the phone (step 2b).
export const testItems: InventoryItem[] = [
  { id: '1', name: 'Milk', quantity: 1, unit: 'l', category: 'Dairy' },
  { id: '2', name: 'Yogurt', quantity: 4, unit: 'pcs', category: 'Dairy' },
  { id: '3', name: 'Butter', quantity: 250, unit: 'g', category: 'Dairy' },
  { id: '4', name: 'Eggs', quantity: 6, unit: 'pcs', category: 'Eggs' },
  { id: '5', name: 'Apples', quantity: 5, unit: 'pcs', category: 'Fruit' },
  { id: '6', name: 'Bananas', quantity: 3, unit: 'pcs', category: 'Fruit' },
  { id: '7', name: 'Pasta', quantity: 500, unit: 'g', category: 'Pantry' },
  { id: '8', name: 'Rice', quantity: 1, unit: 'kg', category: 'Pantry' },
  { id: '9', name: 'Canned tomatoes', quantity: 2, unit: 'pcs', category: 'Pantry' },
  { id: '10', name: 'Carrots', quantity: 500, unit: 'g', category: 'Vegetables' },
  { id: '11', name: 'Tomatoes', quantity: 6, unit: 'pcs', category: 'Vegetables' },
  { id: '12', name: 'Cucumber', quantity: 1, unit: 'pcs', category: 'Vegetables' },
];
