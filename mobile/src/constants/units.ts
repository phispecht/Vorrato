import type { Unit } from '../types/inventory';

export const UNITS: Unit[] = ['pcs', 'g', 'kg', 'ml', 'l'];

// Units with the same base can be added together; size is expressed in that base.
export const UNIT_SIZES: Record<Unit, { base: Unit; size: number }> = {
  pcs: { base: 'pcs', size: 1 },
  g: { base: 'g', size: 1 },
  kg: { base: 'g', size: 1000 },
  ml: { base: 'ml', size: 1 },
  l: { base: 'ml', size: 1000 },
};

export const DEFAULT_QUANTITY = '1';
export const DEFAULT_UNIT: Unit = 'pcs';
export const DEFAULT_CATEGORY = 'Other';
