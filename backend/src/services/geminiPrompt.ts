import { CATEGORIES, UNITS } from '../config.ts';

export const INSTRUCTIONS = `You read photos for a household grocery inventory app.
The photo shows groceries, or a shop receipt (Kassenzettel).

List each different food or drink item once.
- name: as written on the product or receipt, in the language shown (usually German). Use the product
  name and brand text you can read; on a receipt, write out abbreviations where the meaning is clear.
- quantity: how many units, or the amount in the given unit, as a number above zero. On a receipt use the
  quantity or weight printed there. For loose items you can only count, use the number you see.
- unit: one of ${UNITS.join(', ')}. Use pcs for items counted individually.
- category: one of ${CATEGORIES.join(', ')}.

Only list what you can actually see or read. Do not guess hidden items. Skip non-food items, bags, deposits
(Pfand), discounts, totals and tax lines. If nothing is recognisable, return an empty list.`;

// JSON Schema for the model's answer. Units and categories are limited to the known lists.
export const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          quantity: { type: 'number' },
          unit: { type: 'string', enum: [...UNITS] },
          category: { type: 'string', enum: [...CATEGORIES] },
        },
        required: ['name', 'quantity', 'unit', 'category'],
      },
    },
  },
  required: ['items'],
};
