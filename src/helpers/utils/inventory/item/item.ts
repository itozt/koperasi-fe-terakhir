import { UnitProperty } from '@/helpers/utils/inventory/master_data/unit/unit';
import { WarehouseProperty } from '@/helpers/utils/inventory/master_data/warehouse/warehouse';

export const itemStatusOptions = [
  { label: 'Active', value: 1 },
  { label: 'Inactive', value: 0 },
];
export interface ItemProperty {
  pkid?: string | number;
  item_category_pkid: string | number | null;
  unit_pkid: string | number | null;
  tax_pkid: string | number | null;
  currency_code: string | null;
  name: string | null;
  purchase_price: number | null;
  selling_price: number | null;
  description: string | null;
  sku: string | null;
  status: boolean | null;
  barcode: string | null;
  weight: number | null;
  dimensions: number | null;
  code?: string;
  unit?: UnitProperty;
  warehouse?: WarehouseProperty;
}

export interface ItemCreatePayload {
  code?: string;
  item_category_id: number;
  unit_id: number | null;
  tax_id: number | null;
  currency_code: string | null;
  name: string | null;
  purchase_price: number;
  selling_price: number;
  description: string;
  status: boolean;
  sku: string;
  barcode: string;
  weight: number;
  dimensions: number;
}

export type ItemUpdatePayload = ItemCreatePayload;

export interface ItemDropdownProperty {
  pkid: number | null;
  code: string | null;
  name: string | null;
  unit_name: string | null;
  unit_symbol: string | null;
  unit_category: string | null;
  category_name: string | null;
  purchase_price: number | null;
  selling_price: number | null;
}
export const itemInitialState: ItemProperty = {
  code: '',
  item_category_pkid: null,
  unit_pkid: null,
  tax_pkid: null,
  currency_code: 'IDR',
  name: null,
  purchase_price: null,
  selling_price: null,
  description: null,
  sku: null,
  status: true,
  barcode: null,
  weight: null,
  dimensions: null,
};

export const itemDropdownInitialState: ItemDropdownProperty = {
  pkid: null,
  code: null,
  name: null,
  unit_name: null,
  unit_symbol: null,
  unit_category: null,
  category_name: null,
  purchase_price: null,
  selling_price: null,
};
export interface Currency {
  pkid: number;
  code: string;
  name: string;
  symbol: string;
}

export interface Tax {
  pkid: number;
  code: string;
  type: string;
  name: string;
  rate: number;
  description: string;
  effective_date: string;
  jurisdiction: string;
  calculation_method: string;
  is_active: boolean;
}

export interface ItemCategory {
  pkid: number;
  code: string;
  coa_pkid: number;
  name: string;
  description: string;
  status: boolean;
}

export interface ItemDetail extends ItemProperty {
  currency: Currency | null;
  tax: Tax | null;
  item_category: ItemCategory | null;
  created_by: string | null;
  created_date: string | null;
  created_host: string | null;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  tenant_id: string | null;
  is_deleted: boolean | null;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
}
