export type Unit = 'pcs' | 'g' | 'kg' | 'ml' | 'l';

export type InventoryItem = {
  id: string; // UUID
  name: string;
  quantity: number;
  unit: Unit;
  category: string;
  updatedAt: string; // ISO timestamp
  deletedAt: string | null; // null = still at home
};

// What is needed to create an item; the database code fills in the rest.
export type NewInventoryItem = Pick<InventoryItem, 'name' | 'quantity' | 'unit' | 'category'>;

// One category heading with its items, in the shape SectionList expects.
export type InventorySection = {
  title: string;
  data: InventoryItem[];
};

export type AddItemScreenProps = {
  onClose: () => void;
  onSaved: () => void;
};
