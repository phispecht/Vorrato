import { UNIT_SIZES } from '../constants/units';
import type { Unit } from '../types/inventory';

// Accepts "2", "1.5" and "1,5". Returns null unless the number is above zero.
export function parseQuantity(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) return null;
  const quantity = Number(trimmed.replace(',', '.'));
  return quantity > 0 ? quantity : null;
}

// Returns null if the units cannot be converted into each other.
export function convertQuantity(quantity: number, from: Unit, to: Unit): number | null {
  if (UNIT_SIZES[from].base !== UNIT_SIZES[to].base) return null;
  return (quantity * UNIT_SIZES[from].size) / UNIT_SIZES[to].size;
}
