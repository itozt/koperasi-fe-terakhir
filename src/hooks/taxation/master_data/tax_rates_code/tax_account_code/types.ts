/**
 * Types for TaxAccountCode Master Data
 * Disesuaikan dengan model, DTO, dan struktur response backend terbaru.
 */

// ===== Relation Types =====
export interface TaxType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

// ===== Entities & DTOs =====
export interface TaxAccountCode {
  code: string;
  name: string;
  tax_type_id: string;
  description?: string | null;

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

  // Optional relations when includeRelation is provided
  taxType?: TaxType | null;
  // Unknown structure; backend returns an array when included
  depositTypeMappings?: unknown[] | null;
}

export interface TaxAccountCodeForm {
  code: string;
  name: string;
  tax_type_id: string;
  description?: string | null;
}

export interface TaxAccountCodeEditForm extends Partial<TaxAccountCodeForm> {
  code: string;
}

export type TaxAccountCodeRow = TaxAccountCode & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface TaxAccountCodeDropdownItem {
  code: string;
  name: string;
}

export interface TaxAccountCodeDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxAccountCodeDropdownItem[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxAccountCodeListResponse = BaseServiceResponse<TaxAccountCode[]>;
export type TaxAccountCodeDetailResponse = BaseServiceResponse<TaxAccountCode>;
