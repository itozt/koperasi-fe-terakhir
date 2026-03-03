export interface AssetDisposalProperty {
  asset_id: string | number;
  disposal_date: string;
  disposal_reason: string;
  selling_price: number;
  account_receive_id?: number | null;
  notes?: string;
  posting_gl_journal?: boolean;
  posting_coa_id?: string | null;
  title?: string | null;
  disposal_method?: string | null;
  description?: string | null;
  asset_pkid?: number | null;
}

export const assetDisposalInitialState: AssetDisposalProperty = {
  asset_id: '',
  disposal_date: '',
  disposal_reason: '',
  selling_price: 0,
  account_receive_id: null,
  notes: '',
  posting_gl_journal: false,
  posting_coa_id: null,
};
