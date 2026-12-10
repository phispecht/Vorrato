import type { Photo, Recogniser } from '../types/recognition.ts';

// Returns the same items for every photo, without calling a model.
export const fakeRecogniser: Recogniser = {
  async recognise(_photo: Photo) {
    return [
      { name: 'Vollmilch', quantity: 1, unit: 'l', category: 'Dairy' },
      { name: 'Eier', quantity: 6, unit: 'pcs', category: 'Eggs' },
    ];
  },
};
