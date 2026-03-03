import { ItemProperty } from '../inventory/item/item';
import { WarehouseProperty } from '../inventory/master_data/warehouse/warehouse';
import { SalesOrderProperty } from '../sales/sales';

export interface ProductionRequestProperty {
  pkid?: number | null;
  code: string | null;
  start_date: Date | null;
  end_date: Date | null;
  quantity: number | null;
  status: string | null;
  item_pkid: number | null;
  sales_order_pkid?: number | null;
  warehouse_pkid?: number | null;
  salesOrder?: SalesOrderProperty;
  warehouse?: WarehouseProperty;
  item?: ItemProperty;
}

export const productionRequestInitialState: ProductionRequestProperty = {
  // pkid: null,
  code: null,
  start_date: null,
  end_date: null,
  quantity: null,
  status: null,
  item_pkid: null,
  sales_order_pkid: null,
  warehouse_pkid: null,
};
