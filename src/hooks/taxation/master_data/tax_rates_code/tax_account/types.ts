/**
 * Types for TaxAccount Master Data
 * Disesuaikan dengan model, DTO, dan struktur response terbaru.
 */

// ===== Relation Types =====
export interface TaxType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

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

// ===== Entities & DTOs =====
export interface TaxAccount {
  id: string;
  taxpayer_id: string;
  tax_type_id: string;
  code: string;
  name: string;
  gl_account_code: string;
  debit_credit_id: string;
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

  // Relations (optional when includeRelation=true)
  taxpayer?: {
    id: string;
    code?: string;
    name?: string;
    tax_number?: string;
    company_name?: string;
  } | null;
  taxType?: TaxType;
  debitCreditIndicator?: LookupValue;
}

export interface TaxAccountForm {
  taxpayer_id: string;
  tax_type_id: string;
  code: string;
  name: string;
  gl_account_code: string;
  debit_credit_id: string;
  notes?: string | null;
}

export interface TaxAccountEditForm extends Partial<TaxAccountForm> {
  id: string;
}

export type TaxAccountRow = TaxAccount & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface TaxAccountDropdownItem {
  id: string;
  code: string;
  name: string;
}

export interface TaxAccountDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxAccountDropdownItem[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxAccountListResponse = BaseServiceResponse<TaxAccount[]>;
export type TaxAccountDetailResponse = BaseServiceResponse<TaxAccount>;
