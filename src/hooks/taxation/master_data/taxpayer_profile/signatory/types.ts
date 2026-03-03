// ==========================
// Signatory Mapping Types
// ==========================

// Generic base response from backend services
export interface BaseApiResponse<T> {
  isSuccess: boolean;
  status: number;
  message: string;
  data: T;
}

// Input payload for creating/updating a signatory mapping
export interface SignatoryInput {
  taxpayer_id: string;
  global_signatory_id: string;
  tax_id: string;
}

// Global signatory relation (from General System)
export interface GlobalSignatory {
  pkid: number;
  name: string;
  national_id?: string;
  npwp?: string;
  position?: string;
  signature_path?: string;
  is_active: boolean;
  effective_date: string | Date;
  end_date?: string | Date | null;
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

// Minimal taxpayer data included when includeRelation=true
export interface TaxpayerRelation {
  id: string;
  tax_number: string;
  company_name: string;
  address: string;
  city: string;
  state_province: string;
  postal_code: string;
}

// Signatory mapping row; relations are optional
export interface SignatoryRow {
  id: string;
  taxpayer_id: string;
  global_signatory_id: string;
  tax_id: string;

  // audit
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

  // relations (optional)
  global_signatory?: GlobalSignatory;
  taxpayer?: TaxpayerRelation;
}

export interface SignatoryDropdownRow {
  id: string;
  taxpayer_id: string;
  global_signatory_id: string;
  tax_id: string;
  name?: string; // from global relation (optional)
  position?: string; // from global relation (optional)
}

export interface GlobalSignatoryDropdownRow {
  pkid: number;
  name: string;
  npwp: string | null;
  position: string | null;
  is_active: boolean;
}
