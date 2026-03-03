export interface AssetProperty {
  name: string | null;
  type_of_asset: string | null;
  price: number | null;
  purchase_date: Date | null;
  quantity: number | null;
  total_price: number | null;
  residual_value: number | null;
  address: string | null;
  department: string | null;
  description: string | null;
  monthly_depreciation_tax?: number | null;
  actual_hours_per_day: number | null;
  actual_days_per_week: number | null;
  is_machine?: boolean | null;
  status?: string | null;
  supplier: string | null;
  start_depreciation_date: Date | null;
  account_of_asset: string | null;
  account_modal_asset: string | null;
  account_depreciation_expense_asset: string | null;
  account_accumulated_depreciation_asset: string | null;
  category_pkid: number | null;
  fiscal_type_pkid: number | null;
  group_pkid: number | null;
  number_group_pkid: number | null;
  usage_account_pkid?: number | null;
  pkid?: number | null;
  book_value?: number;
}

export interface AssetApiPayload extends Omit<
  AssetProperty,
  | 'price'
  | 'total_price'
  | 'residual_value'
  | 'book_value'
  | 'monthly_depreciation_tax'
  | 'category_pkid'
  | 'fiscal_type_pkid'
  | 'group_pkid'
  | 'number_group_pkid'
  | 'account_of_asset'
  | 'account_modal_asset'
  | 'account_depreciation_expense_asset'
  | 'account_accumulated_depreciation_asset'
> {
  price: number;
  total_price: number;
  residual_value?: number;
  book_value?: number;
  monthly_depreciation_tax?: number;
  category_id: number;
  fiscal_type_id: number;
  group_id: number;
  number_group_id: number;
  account_of_asset: number;
  account_modal_asset: number;
  account_depreciation_expense_asset: number;
  account_accumulated_depreciation_asset: number;
}

export interface AssetAccountDetail {
  id: number;
  code: string;
  name: string;
  status: string;
}

export interface AssetCategoryDetail {
  id: number;
  name: string;
}

export interface AssetFiscalTypeDetail {
  id: number;
  name: string;
  estimated_life: number;
  depreciation_method: string;
  depreciation_rate: number;
  description: string;
}

export interface AssetGroupDetail {
  id: number;
  name: string;
  class_number: string;
}

export interface AssetNumberGroupDetail {
  id: number;
  name: string;
  group_number: number;
  group_id: number;
}

export interface AssetDetail {
  id: number;
  name: string;
  code_of_asset: string;
  type_of_asset: string;
  price: number;
  purchase_date: string;
  quantity: number;
  total_price: number;
  book_value: number;
  residual_value: number;
  address: string;
  department: string;
  description: string;
  monthly_depreciation_tax: number;
  actual_hours_per_day: number;
  actual_days_per_week: number;
  status: string;
  supplier: string;
  start_depreciation_date: string;
  account_of_asset: number;
  account_modal_asset: number;
  account_depreciation_expense_asset: number;
  account_accumulated_depreciation_asset: number;
  category_id: number;
  fiscal_type_id: number;
  group_id: number;
  number_group_id: number;
  last_depreciation_date: string | null;
  is_machine?: boolean;
  created_date?: string;
  updated_date?: string;
  category?: AssetCategoryDetail;
  fiscal_type?: AssetFiscalTypeDetail;
  group?: AssetGroupDetail;
  number_group?: AssetNumberGroupDetail;
  account_of_asset_detail?: AssetAccountDetail;
  account_modal_asset_detail?: AssetAccountDetail;
  account_depreciation_expense_detail?: AssetAccountDetail;
  account_accumulated_depreciation_detail?: AssetAccountDetail;
}

export const assetRegistrationInitialState: AssetProperty = {
  name: null,
  type_of_asset: null,
  price: null,
  purchase_date: null,
  quantity: null,
  total_price: 0,
  residual_value: 0,
  book_value: 0,
  address: null,
  actual_hours_per_day: 0,
  actual_days_per_week: 0,
  supplier: null,
  is_machine: false,
  start_depreciation_date: null,
  account_of_asset: null,
  account_modal_asset: null,
  account_depreciation_expense_asset: null,
  account_accumulated_depreciation_asset: null,
  category_pkid: null,
  fiscal_type_pkid: null,
  group_pkid: null,
  number_group_pkid: null,
  usage_account_pkid: null,
  description: null,
  department: null,
};
