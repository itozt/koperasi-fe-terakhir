/**
 * Types for TaxObjectCode Master Data
 * Disesuaikan dengan model, DTO, dan struktur response terbaru.
 */

// ===== Relation Types =====
export interface TaxType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface TaxRate {
  id: string;
  tax_object_code_id: string;
  rate: number;
  effective_date: string; // ISO date
  end_date?: string | null; // ISO date
  description?: string | null;
}

// ===== Entities & DTOs =====
export interface TaxObjectCode {
  id: string;
  tax_type_id: string;
  code: string;
  description: string;
  default_rate: number;
  is_final: boolean;
  requires_facility: boolean;
  effective_date: string; // ISO date
  end_date?: string | null; // ISO date
  tax_authority_reference?: string | null;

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

  // Relations (optional when includeRelation is provided)
  taxType?: TaxType;
  taxRates?: TaxRate[];
}

export interface TaxObjectCodeForm {
  tax_type_id: string;
  code: string;
  description: string;
  default_rate: number;
  is_final: boolean;
  requires_facility: boolean;
  effective_date: string; // ISO date
  end_date?: string | null; // ISO date
  tax_authority_reference?: string | null;
}

export interface TaxObjectCodeDropdownItem {
  id: string;
  code: string;
  description: string;
  default_rate: number;
  is_final: boolean;
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxObjectCodeListResponse = BaseServiceResponse<TaxObjectCode[]>;
export type TaxObjectCodeDetailResponse = BaseServiceResponse<TaxObjectCode>;
