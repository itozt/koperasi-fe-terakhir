export interface AssetTransferProperty {
  pkid?: number;
  title: string;
  asset_pkid: string | number;
  new_address: string;
  new_department: string;
  transfer_method: string;
  transfer_date: string;
  transfer_cost: number | string;
  quantity: number | string;
  description: string;
  status?: 'pending' | 'approved' | 'transferred';
}

export const assetTransferInitialState: AssetTransferProperty = {
  title: '',
  asset_pkid: '',
  new_address: '',
  new_department: '',
  transfer_method: '',
  transfer_date: '',
  transfer_cost: '',
  quantity: '',
  description: '',
  status: 'pending',
};
