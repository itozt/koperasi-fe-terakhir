export interface FiscalTypeProperty {
  id?: number;
  pkid?: number;
  name: string;
  estimated_life: number | string;
  depreciation_method: string;
  depreciation_rate: number | string;
  description: string;
  created_date?: string;
  updated_date?: string;
}

export interface FiscalTypeApiPayload {
  name: string;
  estimated_life: number;
  depreciation_method: string;
  depreciation_rate: number;
  description: string;
}

export const fiscalTypeInitialState: FiscalTypeProperty = {
  name: '',
  estimated_life: '',
  depreciation_method: '',
  depreciation_rate: '',
  description: '',
};
