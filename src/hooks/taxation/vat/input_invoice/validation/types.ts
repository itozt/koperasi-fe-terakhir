import type { InputTaxInvoiceEntity } from '../entry/types';

// A compact row used in validation preview
export type ValidationErrorRow = Pick<
  InputTaxInvoiceEntity,
  | 'id'
  | 'invoice_number'
  | 'invoice_date'
  | 'supplier_name'
  | 'supplier_npwp'
  | 'dpp_total'
  | 'vat_total'
  | 'grand_total'
> & {
  validation_status?: string | null;
  validation_errors?: string | null; // JSON string or text from backend
};

// Payload to create an async validation job
export interface ValidationJobCreatePayload {
  ids?: string[]; // optional list of invoice ids to validate
  filter?: Record<string, unknown> | null; // optional filter to validate by query
  name?: string; // optional job name
  id?: string; // optional job id
}

// Minimal job item shape returned by job detail API
export interface ValidationJobItemVM {
  id: string;
  upload_job_id: string;
  status: string;
  metadata?: Record<string, unknown> | null;
  error_message?: string | null;
}

// Minimal job shape returned by job detail API
export interface ValidationJobVM {
  id: string;
  name?: string;
  type?: string;
  status?: string;
  metadata?: Record<string, unknown> | null;
  created_date?: string | null;
}

export interface ValidationJobDetailVM {
  job: ValidationJobVM;
  items: ValidationJobItemVM[];
}

export type PreviewErrorsResponse = ValidationErrorRow[];
