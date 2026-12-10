import { CATEGORIES, UNITS } from '../config.ts';
import type { Category, RecognisedItem, Unit } from '../types/recognition.ts';

const DEFAULT_UNIT: Unit = 'pcs';
const DEFAULT_CATEGORY: Category = 'Other';

// Keeps only usable items from what the model returned: an item needs a name and a quantity
// above zero; an unknown unit or category falls back to a default.
export function cleanItems(raw: unknown): RecognisedItem[] {
  if (!Array.isArray(raw)) {
    throw new Error('The model did not return a list of items.');
  }

  const items: RecognisedItem[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { name, quantity, unit, category } = entry as Record<string, unknown>;

    if (typeof name !== 'string' || !name.trim()) continue;
    if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity <= 0) continue;

    items.push({
      name: name.trim(),
      quantity,
      unit: UNITS.find((known) => known === unit) ?? DEFAULT_UNIT,
      category:
        CATEGORIES.find((known) => typeof category === 'string' && known.toLowerCase() === category.trim().toLowerCase()) ??
        DEFAULT_CATEGORY,
    });
  }
  return items;
}
