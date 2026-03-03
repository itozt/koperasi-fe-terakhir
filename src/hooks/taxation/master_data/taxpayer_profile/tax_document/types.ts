import type { Branch, Taxpayer } from '../company/types';

/**
 * Types for TaxDocument Master Data (FE hooks)
 * Matches latest backend DTOs and responses.
 */

// ===== Common Types =====
export interface LookupValue {
  id: string;
  category?: string;
  code?: string;
  description?: string;
  sequence_number?: number | null;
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
  [key: string]: string | boolean | number | null | undefined;
}

// ===== Entities & DTOs =====
export interface TaxDocument {
  id: string;
  taxpayer_id?: string;
  branch_id?: string;
  document_type_id: string;
  document_number?: string;
  document_name: string;
  file_url: string; // populated by server (Cloudinary URL)
  issue_date?: string; // ISO date
  expiry_date?: string; // ISO date
  issued_by?: string;
  description?: string;
  status_id?: string;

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

  // Relations (optional when includeRelation=true)
  taxpayer?: Taxpayer | null;
  branch?: Branch | null;
  documentType?: LookupValue | null;
  status?: LookupValue | null;
}

export interface TaxDocumentForm {
  taxpayer_id?: string;
  branch_id?: string;
  document_type_id: string;
  document_number?: string;
  document_name: string;
  issue_date?: string;
  expiry_date?: string;
  issued_by?: string;
  description?: string;
  status_id?: string;
}

export type TaxDocumentEditForm = Partial<TaxDocumentForm> & { id: string };

export type TaxDocumentRow = TaxDocument & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface TaxDocumentDropdownItem {
  id: string;
  document_type_id: string;
  document_name: string;
  issue_date?: string;
  expiry_date?: string;
  status_id?: string;
  documentType?: LookupValue | null;
  status?: LookupValue | null;
}

export interface TaxDocumentDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxDocumentDropdownItem[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type TaxDocumentListResponse = BaseServiceResponse<TaxDocument[]>;
export type TaxDocumentDetailResponse = BaseServiceResponse<TaxDocument>;

// ===== Bulk Create DTO (JSON only, requires file_url) =====
export type TaxDocumentBulkCreateItem = Partial<TaxDocumentForm> & {
  document_type_id: string;
  document_name: string;
  file_url?: string; // optional when uploading file
  file?: File | null; // used only on FE for upload
};
