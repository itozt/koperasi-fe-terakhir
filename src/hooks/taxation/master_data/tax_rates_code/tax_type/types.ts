/**
 * Types for TaxType (Master Data Tax Rates Codes)
 * Disesuaikan dengan model, DTO, dan struktur response terbaru.
 */

export interface TaxType {
  id: string;
  code: string;
  name: string;
  description?: string;
  return_type_id: string;
  reporting_period: string;
  filing_deadline_days: number;
  payment_deadline_days: number;
  is_withholding: boolean;
  withholding_slip_format?: string;
  is_final: boolean;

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

  // Relations (optional, for detail/relations endpoint)
  returnType?: LookupValue;
  taxObjectCodes?: TaxObjectCode[];
  taxRates?: TaxRate[];
  taxPeriods?: TaxPeriod[];
  taxAccounts?: TaxAccount[];
  taxAccountCodes?: TaxAccountCode[];
  depositTypeCodes?: DepositTypeCode[];
  taxAccountDepositTypeMappings?: TaxAccountDepositTypeMapping[];
}

export interface TaxTypeForm {
  code: string;
  name: string;
  description?: string;
  return_type_id: string;
  reporting_period: string;
  filing_deadline_days: number;
  payment_deadline_days: number;
  is_withholding: boolean;
  withholding_slip_format?: string;
  is_final: boolean;
}

export interface TaxTypeEditForm extends TaxTypeForm {
  id: string;
}

export type TaxTypeRow = TaxType & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

/** Dropdown type for select/search */
export interface TaxTypeDropdownItem {
  id: string;
  code: string;
  name: string;
  is_withholding: boolean;
  is_final: boolean;
}

export interface TaxTypeDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxTypeDropdownItem[];
}

/** ========== RELATION TYPES ========== */

// LookupValue (for returnType)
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

// TaxObjectCode
export interface TaxObjectCode {
  id: string;
  tax_type_id: string;
  code: string;
  description: string;
  default_rate: number;
  is_final: boolean;
  requires_facility: boolean;
  effective_date: string;
  end_date?: string | null;
  tax_authority_reference?: string | null;
  is_active: boolean;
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
}

// TaxRate
export interface TaxRate {
  id: string;
  tax_type_id: string;
  tax_object_code_id: string;
  code: string;
  description: string;
  percentage: number;
  effective_date: string;
  end_date?: string | null;
  min_threshold?: number | null;
  max_threshold?: number | null;
  notes?: string | null;
  is_active: boolean;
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
}

// TaxPeriod
export interface TaxPeriod {
  id: string;
  taxpayer_id: string;
  tax_type_id: string;
  period_month: number;
  period_year: number;
  start_date: string;
  end_date: string;
  filing_deadline: string;
  payment_deadline: string;
  filing_status_id: string;
  payment_status_id: string;
  locked_by_system: boolean;
  locked_date?: string | null;
  notes?: string | null;
  is_active: boolean;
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
}

// TaxAccount
export interface TaxAccount {
  id: string;
  taxpayer_id: string;
  tax_type_id: string;
  code: string;
  name: string;
  gl_account_code: string;
  debit_credit_id: string;
  notes?: string | null;
  is_active: boolean;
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
}

// TaxAccountCode
export interface TaxAccountCode {
  code: string;
  name: string;
  tax_type_id: string;
  description?: string | null;
  is_active: boolean;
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
}

// DepositTypeCode
export interface DepositTypeCode {
  code: string;
  name: string;
  tax_type_id: string;
  description?: string | null;
  is_active: boolean;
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
}

// TaxAccountDepositTypeMapping
export interface TaxAccountDepositTypeMapping {
  id: string;
  tax_account_code: string;
  deposit_type_code: string;
  tax_type_id: string;
  description: string;
  is_active: boolean;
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
}

/** ========== RESPONSE TYPES ========== */

export interface TaxTypeListResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: {
    data: TaxType[];
    count: number;
  };
}

export interface TaxTypeDetailResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxType;
}
