import { ProductionRequestProperty } from './production_request';
import { ItemProperty } from '../inventory/item/item';
import { WarehouseProperty } from '../inventory/master_data/warehouse/warehouse';

export interface ProductionOrderProperty {
  code?: string | null;
  pkid?: number | null;
  quantity: number | null;
  start_date: Date | null;
  end_date: Date | null;
  status: string | null;
  description: string | null;
  item_pkid: number | null;
  production_request_pkid: number | null;
  warehouse_pkid: number | null;
  warehouse?: WarehouseProperty;
  item?: ItemProperty;
  productionRequest?: ProductionRequestProperty;
}

export const productionOrderInitialState: ProductionOrderProperty = {
  pkid: null,
  quantity: null,
  start_date: null,
  end_date: null,
  status: null,
  description: null,
  item_pkid: null,
  production_request_pkid: null,
  warehouse_pkid: null,
};
