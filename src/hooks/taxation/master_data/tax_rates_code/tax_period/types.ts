/**
 * Types for TaxPeriod Master Data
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
export interface TaxPeriod {
  id: string;
  taxpayer_id: string;
  tax_type_id: string;
  period_month: number;
  period_year: number;
  start_date: string; // ISO date
  end_date: string; // ISO date
  filing_deadline: string; // ISO date
  payment_deadline: string; // ISO date
  filing_status_id: string;
  payment_status_id: string;
  locked_by_system: boolean;
  locked_date?: string | null; // ISO datetime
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

  // Relations (optional when includeRelations=true)
  taxpayer?: {
    id: string;
    // legacy optional fields
    code?: string;
    name?: string;
    // preferred fields from latest API
    tax_number?: string;
    company_name?: string;
  } | null;
  taxType?: TaxType;
  filingStatus?: LookupValue;
  paymentStatus?: LookupValue;
}

export interface TaxPeriodForm {
  taxpayer_id: string;
  tax_type_id: string;
  period_month: number;
  period_year: number;
  start_date: string; // ISO date
  end_date: string; // ISO date
  filing_deadline: string; // ISO date
  payment_deadline: string; // ISO date
  filing_status_id: string;
  payment_status_id: string;
  locked_by_system: boolean;
  locked_date?: string | null; // ISO datetime
  notes?: string | null;
}

export interface TaxPeriodEditForm extends Partial<TaxPeriodForm> {
  id: string;
}

export type TaxPeriodRow = TaxPeriod & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface TaxPeriodDropdownItem {
  id: string;
  label: string;
  period_month: number;
  period_year: number;
  tax_type_id: string;
  taxpayer_id: string;
}

export interface TaxPeriodDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxPeriodDropdownItem[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxPeriodListResponse = BaseServiceResponse<TaxPeriod[]>;
export type TaxPeriodDetailResponse = BaseServiceResponse<TaxPeriod>;
