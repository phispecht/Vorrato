import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cleanItems } from '../cleanItems.ts';

const milk = { name: 'Vollmilch', quantity: 1, unit: 'l', category: 'Dairy' };

describe('cleanItems', () => {
  it('keeps valid items unchanged', () => {
    assert.deepEqual(cleanItems([milk]), [milk]);
  });

  it('returns an empty list for an empty list', () => {
    assert.deepEqual(cleanItems([]), []);
  });

  it('trims names', () => {
    assert.equal(cleanItems([{ ...milk, name: '  Vollmilch ' }])[0].name, 'Vollmilch');
  });

  it('drops items without a usable name', () => {
    assert.deepEqual(cleanItems([{ ...milk, name: '  ' }, { ...milk, name: 5 }, { quantity: 1 }]), []);
  });

  it('drops items without a quantity above zero', () => {
    const bad = [0, -1, NaN, Infinity, '2', null, undefined];
    assert.deepEqual(cleanItems(bad.map((quantity) => ({ ...milk, quantity }))), []);
  });

  it('uses "pcs" for an unknown unit', () => {
    assert.equal(cleanItems([{ ...milk, unit: 'cups' }])[0].unit, 'pcs');
    assert.equal(cleanItems([{ ...milk, unit: undefined }])[0].unit, 'pcs');
  });

  it('uses "Other" for an unknown category', () => {
    assert.equal(cleanItems([{ ...milk, category: 'Sweets' }])[0].category, 'Other');
    assert.equal(cleanItems([{ ...milk, category: 7 }])[0].category, 'Other');
  });

  it('accepts a known category in other capitals, using the standard spelling', () => {
    assert.equal(cleanItems([{ ...milk, category: ' meat & FISH ' }])[0].category, 'Meat & fish');
  });

  it('skips entries that are not objects and keeps the others', () => {
    assert.deepEqual(cleanItems(['milk', null, 3, milk]), [milk]);
  });

  it('throws when the result is not a list', () => {
    for (const raw of [undefined, null, 'milk', { items: [milk] }]) {
      assert.throws(() => cleanItems(raw), /did not return a list/);
    }
  });
});
