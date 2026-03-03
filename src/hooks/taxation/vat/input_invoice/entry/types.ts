// Shared types for Input Invoice entry
// Align frontend types with backend DTO/model: InputTaxInvoice

// Core entity returned by backend
export interface InputTaxInvoiceEntity {
  id: string;
  invoice_number: string;
  invoice_date?: string | null;

  // monetary fields
  dpp_total?: number | string | null;
  vat_total?: number | string | null;
  grand_total?: number | string | null;

  // supplier snapshot
  supplier_name?: string | null;
  supplier_npwp?: string | null;
  supplier_address?: string | null;
  supplier_tax_id?: string | null;
  supplier_name_raw?: string | null;

  // pointers to master data
  taxpayer_id?: string | null;
  branch_id?: string | null;

  // invoice serial and validation metadata
  serial_number?: string | null;
  validation_status?: string | null;
  error_summary?: string[] | null;
  description?: string | null;

  // snapshots for rendering
  taxpayer?: { tax_number?: string; company_name?: string } | null;
  branch?: { branch_code?: string; branch_name?: string } | null;

  // source pointers
  source_system: string;
  source_db?: string | null;
  source_entity_type: string;
  source_entity_id: string;
  source_path?: string | null;
  source_hash?: string | null;
  related_sources?: unknown | null;

  upload_status?: string | null;
  notes?: string | null;

  // metadata
  tenant_id?: number;
  created_by?: string | null;
  created_date?: string | null;
  created_host?: string | null;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

// Form used to create/update from frontend
export interface InputTaxInvoiceForm {
  invoice_number: string;
  invoice_date?: string | null;
  supplier_name?: string | null;
  supplier_npwp?: string | null;
  supplier_address?: string | null;
  dpp_total?: number | string | null;
  vat_total?: number | string | null;
  grand_total?: number | string | null;
  source_system?: string;
  source_entity_type?: string;
  source_entity_id?: string;
  notes?: string | null;
}

export interface InputTaxInvoiceEditForm extends Partial<InputTaxInvoiceForm> {
  id: string;
}

export type InputTaxInvoiceRow = InputTaxInvoiceEntity & {
  [key: string]: unknown;
};
