// Re-export types defined in types.ts for backward compatibility with previous import paths.
export * from './types';
// New TaxSetting types aligned with updated backend API
export interface TaxSetting {
  id: string;
  taxpayer_id: string;
  branch_id?: string | null;
  code: string;
  name: string;
  value: string;
  value_type: string;
  notes?: string | null;
  setting_scope: string;
  tenant_id?: number;
  created_by?: string;
  created_date?: string;
  created_host?: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
  // Relations (optional) - summary aligned
  taxpayer?: {
    id: string;
    tax_number: string;
    company_name: string;
    business_type?: string | null;
    industry_code?: string | null;
    tax_office_code?: string | null;
  } | null;
  branch?: {
    id: string;
    taxpayer_id: string;
    branch_code: string;
    branch_name: string;
    city?: string | null;
    tax_office_code?: string | null;
  } | null;
}

export interface TaxSettingForm {
  taxpayer_id: string;
  branch_id?: string | null;
  code: string;
  name: string;
  value: string;
  value_type: string;
  notes?: string | null;
  setting_scope: string;
}

export interface TaxSettingDropdownItem {
  id: string;
  code: string;
  name: string;
  value: string;
}

export interface TaxSettingDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxSettingDropdownItem[];
}

export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxSettingListResponse = BaseServiceResponse<TaxSetting[]>;
export type TaxSettingDetailResponse = BaseServiceResponse<TaxSetting>;
