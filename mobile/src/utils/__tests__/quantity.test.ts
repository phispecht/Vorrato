import { convertQuantity, parseQuantity } from '../quantity';

describe('parseQuantity', () => {
  it.each([
    ['2', 2],
    ['1.5', 1.5],
    ['1,5', 1.5],
    [' 250 ', 250],
  ])('reads "%s" as %d', (text, expected) => {
    expect(parseQuantity(text)).toBe(expected);
  });

  it.each(['', '0', '-1', 'two', '1,2,3', '1.', '0x10', '1e3'])('rejects "%s"', (text) => {
    expect(parseQuantity(text)).toBeNull();
  });
});

describe('convertQuantity', () => {
  it.each([
    [500, 'ml', 'l', 0.5],
    [2, 'l', 'ml', 2000],
    [1.5, 'kg', 'g', 1500],
    [250, 'g', 'kg', 0.25],
    [3, 'pcs', 'pcs', 3],
  ] as const)('converts %d %s to %s', (quantity, from, to, expected) => {
    expect(convertQuantity(quantity, from, to)).toBe(expected);
  });

  it.each([
    ['pcs', 'g'],
    ['g', 'ml'],
    ['l', 'kg'],
  ] as const)('cannot convert %s to %s', (from, to) => {
    expect(convertQuantity(1, from, to)).toBeNull();
  });
});
