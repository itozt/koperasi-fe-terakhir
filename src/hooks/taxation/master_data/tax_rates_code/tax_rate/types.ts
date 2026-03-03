/**
 * Types for TaxRate Master Data (frontend aligned with backend TaxRateResultDTO).
 * includeRelation param (backend) is exposed here as includeRelation (singular) for consistency.
 */

// ===== Relation Types =====
export interface TaxTypeRelation {
  id: string;
  code: string;
  name?: string;
  description?: string;
}

export interface TaxObjectCodeRelation {
  id: string;
  code: string;
  description?: string;
  default_rate?: number;
}

// ===== Entity & DTO =====
export interface TaxRate {
  id: string;
  tax_type_id: string;
  tax_object_code_id: string;
  code: string;
  description: string;
  percentage: number;
  effective_date: string; // ISO date
  end_date?: string | null; // ISO date
  min_threshold?: number | null;
  max_threshold?: number | null;
  notes?: string | null;

  // Audit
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

  // Optional relations when includeRelation provided
  taxType?: TaxTypeRelation;
  taxObjectCode?: TaxObjectCodeRelation;
}

export interface TaxRateForm {
  tax_type_id: string;
  tax_object_code_id: string;
  code: string;
  description: string;
  percentage: number;
  effective_date: string; // ISO date
  end_date?: string | null; // ISO date
  min_threshold?: number | null;
  max_threshold?: number | null;
  notes?: string | null;
}

export interface TaxRateEditForm extends Partial<TaxRateForm> {
  id: string;
}

export type TaxRateRow = TaxRate & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface TaxRateDropdownItem {
  id: string;
  code: string;
  description: string;
  percentage: number;
}

export interface TaxRateDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxRateDropdownItem[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxRateListResponse = BaseServiceResponse<{
  data: TaxRate[];
  total: number;
}>;
export type TaxRateDetailResponse = BaseServiceResponse<TaxRate>;
