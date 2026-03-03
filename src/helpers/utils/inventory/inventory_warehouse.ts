export interface InventoryWarehouseProperty {
  pkid?: number | null;
  item_pkid: number | null;
  quantity: number | null;
  warehouse_pkid: number | null;
  reorder_level: number | null;
  reorder_quantity: number | null;
  last_restocked: string | null;
  expiry_date: string | null;
}

export const inventoryWarehouseInitialState: InventoryWarehouseProperty = {
  pkid: null,
  item_pkid: null,
  quantity: null,
  warehouse_pkid: null,
  reorder_level: null,
  reorder_quantity: null,
  last_restocked: null,
  expiry_date: null,
};
