import type { CATEGORIES, UNITS } from '../config.ts';

export type Unit = (typeof UNITS)[number];
export type Category = (typeof CATEGORIES)[number];

export type RecognisedItem = {
  name: string;
  quantity: number;
  unit: Unit;
  category: Category;
};

export type Photo = {
  data: Buffer;
  mimeType: string;
};

// Turns a photo into items. Its result is not trusted: see cleanItems.
export type Recogniser = {
  recognise(photo: Photo): Promise<unknown>;
};
