/**
 * Types for TaxpayerBranch Master Data
 * Disesuaikan dengan DTO backend TaxpayerBranchResultDTO dan struktur response terbaru.
 */

export interface TaxpayerBranch {
  id: string;
  taxpayer_id: string;
  parent_branch_id?: string;
  branch_code: string;
  branch_tax_id?: string;
  npwp_branch_number?: string;
  npwp_valid_date?: string;
  branch_name: string;
  address: string;
  city: string;
  state_province: string;
  postal_code: string;
  tax_office_code: string;
  branch_status_id?: string;
  phone?: string;
  email?: string;
  is_pkp: boolean;
  vat_number: string;
  can_issue_tax_invoices: boolean;
  reports_through_hq: boolean;
  certificate_serial_number?: string;
  certificate_valid_from?: string;
  certificate_valid_to?: string;
  efin_code?: string;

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

  // Optional relations when includeRelations=true
  taxpayer?: TaxpayerMinimal;
  parentBranch?: BranchMinimal;
  childBranches?: BranchMinimal[];
  taxOffice?: TaxOfficeMinimal;
  branchStatus?: LookupValueMinimal;
}

export interface TaxpayerBranchForm {
  taxpayer_id: string;
  parent_branch_id?: string;
  branch_code: string;
  branch_tax_id?: string;
  npwp_branch_number?: string;
  npwp_valid_date?: string;
  branch_name: string;
  address: string;
  city: string;
  state_province: string;
  postal_code: string;
  tax_office_code: string;
  branch_status_id?: string;
  phone?: string;
  email?: string;
  is_pkp: boolean;
  vat_number: string;
  can_issue_tax_invoices: boolean;
  reports_through_hq: boolean;
  certificate_serial_number?: string;
  certificate_valid_from?: string;
  certificate_valid_to?: string;
  efin_code?: string;
}

export interface TaxpayerBranchEditForm extends TaxpayerBranchForm {
  id: string;
}

export type TaxpayerBranchRow = TaxpayerBranch & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

/** Dropdown type for select/search */
export interface TaxpayerBranchDropdownItem {
  id: string;
  branch_code: string;
  branch_name: string;
}

export interface TaxpayerBranchDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxpayerBranchDropdownItem[];
}

/** ========== RELATION TYPES (minimal fields based on includes) ========== */
export interface TaxpayerMinimal {
  id: string;
  tax_number: string;
  company_name: string;
  [key: string]: string | boolean | number | null | undefined;
}

export interface BranchMinimal {
  id: string;
  branch_code: string;
  branch_name: string;
  [key: string]: string | boolean | number | null | undefined;
}

export interface TaxOfficeMinimal {
  code: string;
  name: string;
  office_type?: string;
  [key: string]: string | boolean | number | null | undefined;
}

export interface LookupValueMinimal {
  id: string;
  code: string;
  description: string;
  [key: string]: string | boolean | number | null | undefined;
}

/** ========== RESPONSE TYPES ========== */

export interface TaxpayerBranchListResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: {
    data: TaxpayerBranch[];
    count: number;
  };
}

export interface TaxpayerBranchDetailResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxpayerBranch;
}

// Bulk create result shape
export interface TaxpayerBranchBulkCreateResult {
  successful: TaxpayerBranch[];
  failed: { index: number; branchCode: string; error: string }[];
  totalProcessed: number;
}
