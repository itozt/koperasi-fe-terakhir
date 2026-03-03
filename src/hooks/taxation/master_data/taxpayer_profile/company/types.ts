// ==========================
// Taxpayer Types & Relations
// ==========================

export interface Taxpayer {
  id: string;
  tax_number: string;
  npwp_branch_number?: string | null;
  company_name: string;
  beneficial_owner_name?: string | null;
  company_type?: string | null;
  deed_number?: string | null;
  deed_file_url?: string | null;
  address: string;
  city: string;
  state_province: string;
  postal_code: string;
  is_vat_registered: boolean;
  is_pkp: boolean;
  vat_number?: string | null;
  taxpayer_type_id: string;
  taxpayer_type_code?: string;
  taxpayer_type_desc?: string;
  taxpayer_status_id: string;
  taxpayer_status_code?: string;
  taxpayer_status_desc?: string;
  business_type: string;
  industry_code: string;
  industry_code_desc?: string;
  tax_office_code: string;
  tax_office_name?: string;
  tax_office_city?: string;
  email: string;
  phone: string;
  nik?: string | null;
  registration_date: string | Date;
  vat_registration_date?: string | null | Date;
  npwp_valid_date?: string | null | Date;
  npwp_expiry_date?: string | null | Date;
  is_group_member: boolean;
  certificate_serial_number?: string | null;
  certificate_valid_from?: string | null | Date;
  certificate_valid_to?: string | null | Date;
  efin_code?: string | null;
  api_credential_id?: string | null;
  api_credential_expiry?: string | null | Date;
  income_tax_calculation_method: string;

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

  // Relations (all optional)
  taxpayerType?: TaxpayerType;
  taxpayerStatus?: TaxpayerStatus;
  industryCodeInfo?: IndustryCodeInfo;
  taxOfficeInfo?: TaxOfficeInfo;
  branches?: Branch[];
  signatories?: Signatory[];
  taxPeriods?: TaxPeriod[];
  taxSettings?: TaxSetting[];
  taxAccounts?: TaxAccount[];
}

export interface TaxpayerForm {
  tax_number: string;
  npwp_branch_number?: string | null;
  parent_company_id?: string | null;
  company_name: string;
  beneficial_owner_name?: string | null;
  company_type?: string | null;
  deed_number?: string | null;
  deed_file_url?: string | null;
  address: string;
  city: string;
  state_province: string;
  postal_code: string;
  is_vat_registered: boolean;
  is_pkp: boolean;
  vat_number?: string | null;
  taxpayer_type_id: string;
  taxpayer_status_id: string;
  business_type: string;
  industry_code: string;
  tax_office_code: string;
  email: string;
  phone: string;
  nik?: string | null;
  registration_date: string | Date;
  vat_registration_date?: string | null | Date;
  npwp_valid_date?: string | null | Date;
  npwp_expiry_date?: string | null | Date;
  is_group_member: boolean;
  certificate_serial_number?: string | null;
  certificate_valid_from?: string | null | Date;
  certificate_valid_to?: string | null | Date;
  efin_code?: string | null;
  api_credential_id?: string | null;
  api_credential_expiry?: string | null | Date;
  income_tax_calculation_method: string;
}

export type TaxPayerRow = Taxpayer & {
  is_deleted?: boolean;
  taxpayer_type_code?: string;
  taxpayer_type_desc?: string;
  taxpayer_status_code?: string;
  taxpayer_status_desc?: string;
  industry_code_desc?: string;
  tax_office_name?: string;
  tax_office_city?: string;
  [key: string]: string | boolean | number | Date | undefined | null;
};

export interface TaxpayerSummary {
  id: string;
  tax_number: string;
  company_name: string;
  business_type: string;
  industry_code: string;
  tax_office_code: string;
}

export interface TaxpayerDropdown {
  id: string;
  tax_number: string;
  company_name: string;
}

// ==========
// Relations
// ==========

export interface TaxpayerType {
  id: string;
  category: string;
  code: string;
  description: string;
  sequence_number: number | null;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  is_deleted: boolean;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
}

export interface TaxpayerStatus {
  id: string;
  category: string;
  code: string;
  description: string;
  sequence_number: number | null;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  is_deleted: boolean;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
}

export interface IndustryCodeInfo {
  code: string;
  description: string;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by?: string;
  updated_date?: string;
  updated_host?: string;
  is_deleted: boolean;
  deleted_by?: string;
  deleted_date?: string;
  deleted_host?: string;
}

export interface TaxOfficeInfo {
  code: string;
  name: string;
  office_type?: string;
  parent_office_code?: string;
  is_head_office: boolean;
  address?: string;
  city: string;
  state_province?: string;
  postal_code?: string;
  phone?: string;
  email?: string | null;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by?: string;
  updated_date?: string;
  updated_host?: string;
  is_deleted: boolean;
  deleted_by?: string;
  deleted_date?: string;
  deleted_host?: string;
}

// ===================
// Complex Relations
// ===================
export interface Branch {
  id: string;
  taxpayer_id: string;
  parent_branch_id?: string | null;
  branch_code: string;
  branch_tax_id: string;
  npwp_branch_number: string;
  npwp_valid_date?: string | null;
  branch_name: string;
  address: string;
  city: string;
  state_province: string;
  postal_code: string;
  tax_office_code: string;
  branch_status_id: string;
  phone?: string | null;
  email?: string | null;
  is_pkp: boolean;
  vat_number?: string | null;
  can_issue_tax_invoices: boolean;
  reports_through_hq: boolean;
  certificate_serial_number?: string | null;
  certificate_valid_from?: string | null;
  certificate_valid_to?: string | null;
  efin_code?: string | null;
  is_active: boolean;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

export interface Signatory {
  id: string;
  taxpayer_id: string;
  global_signatory_id: string;
  tax_id: string;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string;
  updated_date: string;
  updated_host: string;
  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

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
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string;
  updated_date: string;
  updated_host: string;
  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

export interface TaxSetting {
  id: string;
  taxpayer_id: string;
  branch_id?: string | null;
  code: string;
  name: string;
  value: string;
  value_type: string;
  notes: string;
  setting_scope: string;
  is_active: boolean;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

export interface TaxAccount {
  id: string;
  taxpayer_id: string;
  tax_type_id: string;
  code: string;
  name: string;
  gl_account_code: string;
  debit_credit_id: string;
  notes: string;
  is_active: boolean;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

// ========================
// API Response Types
// ========================
export interface TaxpayerListApiResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: {
    data: Taxpayer[];
    count: number;
  };
}
