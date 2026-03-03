/**
 * Types for DepositTypeCode Master Data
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
export interface DepositTypeCode {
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
  accountMappings?: unknown[] | null;
}

export interface DepositTypeCodeForm {
  code: string;
  name: string;
  tax_type_id: string;
  description?: string | null;
}

export interface DepositTypeCodeEditForm extends Partial<DepositTypeCodeForm> {
  code: string;
}

export type DepositTypeCodeRow = DepositTypeCode & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface DepositTypeCodeDropdownItem {
  code: string;
  name: string;
}

export interface DepositTypeCodeDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: DepositTypeCodeDropdownItem[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type DepositTypeCodeListResponse = BaseServiceResponse<
  DepositTypeCode[]
>;
export type DepositTypeCodeDetailResponse =
  BaseServiceResponse<DepositTypeCode>;
