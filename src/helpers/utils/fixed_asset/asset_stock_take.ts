export interface AssetStockTakeProperty {
  pkid?: number;
  title: string | null;
  stock_take_date: Date | string | null;
  stock_take_by: string | null;
  condition_of_assets: string | null;
  description: string | null;
  status?: string | null;
  asset_id: number | null;
  expected_quantity: number | null;
  actual_quantity: number | null;
  variance?: number | null;
}

export const assetStockTakeInitialState: AssetStockTakeProperty = {
  title: null,
  stock_take_date: null,
  stock_take_by: null,
  condition_of_assets: null,
  description: null,
  status: null,
  asset_id: 0,
  expected_quantity: 0,
  actual_quantity: 0,
  variance: 0,
};
