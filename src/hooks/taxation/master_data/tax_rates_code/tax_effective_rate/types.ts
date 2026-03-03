/**
 * Types for TaxEffectiveRate Master Data
 * Disesuaikan dengan model, DTO, dan struktur response terbaru.
 */

export interface TaxEffectiveRate {
  id: string;
  tax_type_id: string;
  marital_status_id: string;
  employment_type: string;
  dependents_count: number;
  income_min: number;
  income_max: number;
  effective_rate: number;
  year: number;
  notes?: string | null;

  // Audit fields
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

  // Relations (optional)
  taxType?: TaxType;
  maritalStatus?: LookupValue;
}

export interface TaxEffectiveRateForm {
  tax_type_id: string;
  marital_status_id: string;
  employment_type: string;
  dependents_count: number;
  income_min: number;
  income_max: number;
  effective_rate: number;
  year: number;
  notes?: string | null;
}

export interface TaxEffectiveRateEditForm extends TaxEffectiveRateForm {
  id: string;
}

export type TaxEffectiveRateRow = TaxEffectiveRate & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

/** Dropdown type for select/search */
export interface TaxEffectiveRateDropdownItem {
  id: string;
  employment_type: string;
  dependents_count: number;
  effective_rate: number;
  year: number;
}

export interface TaxEffectiveRateDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxEffectiveRateDropdownItem[];
}

/** ========== RELATION TYPES ========== */

export interface TaxType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

// LookupValue (for maritalStatus)
export interface LookupValue {
  id: string;
  category: string;
  code: string;
  description: string;
  sequence_number?: number | null;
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
  [key: string]: string | boolean | number | null | undefined;
}

/** ========== RESPONSE TYPES ========== */

export interface TaxEffectiveRateListResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: {
    data: TaxEffectiveRate[];
    count: number;
  };
}

export interface TaxEffectiveRateDetailResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxEffectiveRate;
}
