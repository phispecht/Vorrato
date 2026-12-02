export type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
};

// One category heading with its items, in the shape SectionList expects.
export type InventorySection = {
  title: string;
  data: InventoryItem[];
};

export type InventoryScreenProps = {
  items: InventoryItem[];
};
