/**
 * Types for TaxAccountDepositTypeMapping Master Data
 * Disesuaikan dengan DTO & response backend terbaru.
 */

// ===== Relation Summary Types (includeRelations=true) =====
export interface TaxAccountCodeRelation {
  code: string;
  name: string;
  tax_type_id: string;
}

export interface DepositTypeCodeRelation {
  code: string;
  name: string;
  tax_type_id: string;
}

export interface TaxTypeRelation {
  id: string;
  code: string;
  name: string;
}

// ===== Entity / Result DTO =====
export interface TaxAccountDepositTypeMapping {
  id: string;
  tax_account_code: string;
  deposit_type_code: string;
  tax_type_id: string;
  description: string;

  // Relations (optional)
  taxAccountCode?: TaxAccountCodeRelation;
  depositTypeCode?: DepositTypeCodeRelation;
  taxType?: TaxTypeRelation;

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
}

// ===== Input / Form DTO =====
export interface TaxAccountDepositTypeMappingForm {
  tax_account_code: string;
  deposit_type_code: string;
  tax_type_id: string;
  description: string;
}

export interface TaxAccountDepositTypeMappingEditForm extends Partial<TaxAccountDepositTypeMappingForm> {
  id: string;
}

export type TaxAccountDepositTypeMappingRow = TaxAccountDepositTypeMapping & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface TaxAccountDepositTypeMappingDropdownItem {
  id: string;
  tax_account_code: string;
  deposit_type_code: string;
  description: string;
  taxAccountCode?: TaxAccountCodeRelation;
  depositTypeCode?: DepositTypeCodeRelation;
  taxType?: TaxTypeRelation;
}

export interface TaxAccountDepositTypeMappingDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxAccountDepositTypeMappingDropdownItem[];
}

// ===== Generic Response Wrapper =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

// ===== Specific Response Shapes =====
export type TaxAccountDepositTypeMappingDetailResponse =
  BaseServiceResponse<TaxAccountDepositTypeMapping>;
export type TaxAccountDepositTypeMappingListResponse = BaseServiceResponse<{
  data: TaxAccountDepositTypeMapping[];
  total: number;
}>;
