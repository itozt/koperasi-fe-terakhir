/**
 * Types for PersonalTaxAllowance (PTKP) Master Data
 * Disesuaikan dengan model, DTO, dan struktur response terbaru.
 */

export interface PersonalTaxAllowance {
  id: string;
  code: string;
  marital_status_id: string;
  dependents_count: number;
  annual_amount: number;
  monthly_amount: number;
  effective_date: string | Date;
  end_date?: string | Date | null;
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
  maritalStatus?: LookupValue; // FK to LookupValue
}

export interface PersonalTaxAllowanceForm {
  code: string;
  marital_status_id: string;
  dependents_count: number;
  annual_amount: number;
  monthly_amount: number;
  effective_date: string | Date;
  end_date?: string | Date | null;
  notes?: string | null;
}

export interface PersonalTaxAllowanceEditForm extends PersonalTaxAllowanceForm {
  id: string;
}

export type PersonalTaxAllowanceRow = PersonalTaxAllowance & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

/** Dropdown type for select/search */
export interface PersonalTaxAllowanceDropdownItem {
  id: string;
  code: string;
  annual_amount: number;
  monthly_amount: number;
}

export interface PersonalTaxAllowanceDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: PersonalTaxAllowanceDropdownItem[];
}

/** ========== RELATION TYPES ========== */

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

export interface PersonalTaxAllowanceListResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: {
    data: PersonalTaxAllowance[];
    count: number;
  };
}

export interface PersonalTaxAllowanceDetailResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: PersonalTaxAllowance;
}
