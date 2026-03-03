export interface AssetMaintenanceProperty {
  title: string | null;
  start_date: Date | null;
  finish_date: Date | null;
  maintenance_type: string | null;
  maintenance_cost: number | null;
  description: string | null;
  asset_id: number | null;
  cash_bank_coa_id?: number | null;
}

export const assetMaintenanceInitialState: AssetMaintenanceProperty = {
  title: null,
  start_date: null,
  finish_date: null,
  maintenance_type: null,
  maintenance_cost: 0,
  description: null,
  asset_id: 0,
  cash_bank_coa_id: null,
};
