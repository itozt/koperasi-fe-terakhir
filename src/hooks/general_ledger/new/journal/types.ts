/**
 * Journal Voucher TypeScript Type Definitions
 * Based on backend DTOs from erp-gl/internal/core/contracts/gl_journal_voucher_contracts.go
 */

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

/**
 * Journal Voucher Status
 */
export type JournalStatus = 'DRAFT' | 'POSTED' | 'VOID';

// ============================================================================
// RELATED TYPES
// ============================================================================

/**
 * GL Account Info (minimal for relations)
 */
export interface GLAccountInfo {
  id: number;
  account_no: string;
  name: string;
}

/**
 * Currency Info (minimal for relations)
 */
export interface CurrencyInfo {
  id: number;
  code: string;
  name: string;
  symbol: string;
}

/**
 * Transaction Type Info
 */
export interface TransactionTypeInfo {
  id: string;
  name: string;
  module_category: string;
  is_active: boolean;
}

/**
 * Transaction Numbering Component Detail
 */
export interface TransactionNumberingDetail {
  id: number;
  sequence: number;
  component_type: string;
  static_value?: string;
}

/**
 * Transaction Numbering Info (detailed for relations)
 */
export interface TransactionNumberingInfo {
  id: number;
  name: string;
  transaction_type_id: string;
  transaction_type?: TransactionTypeInfo;
  auto_number_type: string;
  counter_digit: number;
  is_suspended: boolean;
  details?: TransactionNumberingDetail[];
}

// ============================================================================
// DETAIL ENTITY
// ============================================================================

/**
 * Journal Voucher Detail (line item)
 */
export interface GLJournalDetail {
  id: number;
  journal_voucher_id: number;
  sequence: number;
  account_id: number;
  debit_amount: string; // decimal as string
  credit_amount: string; // decimal as string
  currency_id: number;
  exchange_rate: string; // decimal as string
  prime_amount: string; // decimal as string
  base_amount: string; // decimal as string
  subsidiary_type?: string | null;
  subsidiary_id?: number | null;
  memo?: string | null;
  created_at: string;
  // Relations
  account?: GLAccountInfo;
  currency?: CurrencyInfo;
}

/**
 * Journal Voucher Document (attachment)
 */
export interface GLJournalDocument {
  id: number;
  journal_voucher_id: number;
  cloudinary_public_id: string;
  cloudinary_url: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  description?: string | null;
  sequence: number;
  created_at: string;
}

// ============================================================================
// MAIN ENTITY
// ============================================================================

/**
 * Journal Voucher entity with full details
 */
export interface GLJournalVoucher {
  id: number;
  created_at: string;
  created_by: string;
  created_host: string;
  updated_at: string;
  updated_by: string;
  updated_host: string;
  is_deleted: boolean;
  transaction_number: string;
  trans_date: string; // ISO date string
  source_transaction_type?: string | null;
  external_reference?: string | null;
  source_transaction_id?: number | null;
  description?: string | null;
  status: JournalStatus;
  total_debit: string; // decimal as string
  total_credit: string; // decimal as string
  total_amount: string; // decimal as string
  numbering_format_id?: number | null;
  department_id?: number | null;
  branch_id?: number | null;
  // Relations
  numbering_format?: TransactionNumberingInfo;
  source_type?: TransactionTypeInfo;
  details: GLJournalDetail[];
  documents?: GLJournalDocument[];
}

// ============================================================================
// REQUEST DTOs
// ============================================================================

/**
 * Detail line for create/update requests
 */
export interface CreateGLJournalDetailRequest {
  sequence: number;
  account_id: number;
  debit_amount: string; // decimal string
  credit_amount: string; // decimal string
  currency_id: number;
  exchange_rate: string; // decimal string
  prime_amount: string; // decimal string
  base_amount: string; // decimal string
  subsidiary_type?: string | null;
  subsidiary_id?: number | null;
  memo?: string | null;
}

/**
 * Document metadata for create/update requests
 */
export interface GLJournalDocumentRequest {
  cloudinary_public_id: string;
  cloudinary_url: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  description?: string | null;
  sequence: number;
}

/**
 * Request body for creating a journal voucher
 */
export interface CreateGLJournalVoucherRequest {
  transaction_number?: string; // Optional, auto-generated if empty
  trans_date: string; // ISO date string
  source_transaction_type?: string | null;
  source_transaction_id?: number | null;
  description?: string | null;
  status?: JournalStatus; // Default: DRAFT
  numbering_format_id?: number | null;
  department_id?: number | null;
  branch_id?: number | null;
  details: CreateGLJournalDetailRequest[];
  documents?: GLJournalDocumentRequest[]; // NEW: Document attachments
}

/**
 * Request body for updating a journal voucher
 */
export interface UpdateGLJournalVoucherRequest {
  trans_date?: string; // ISO date string
  description?: string | null;
  numbering_format_id?: number | null;
  department_id?: number | null;
  branch_id?: number | null;
  details?: CreateGLJournalDetailRequest[]; // Full replacement
  documents?: GLJournalDocumentRequest[]; // NEW: Full replacement of documents
}

// ============================================================================
// SPECIAL REQUEST/RESPONSE DTOs
// ============================================================================

/**
 * Request to reverse a journal
 */
export interface ReverseJournalRequest {
  trans_date: string; // ISO date string
  description: string;
}

/**
 * Balance summary of a journal
 */
export interface JournalBalanceSummary {
  total_debit: string; // decimal as string
  total_credit: string; // decimal as string
  is_balanced: boolean;
  difference: string; // decimal as string
}

/**
 * Validation result before posting
 */
export interface JournalValidationResult {
  is_valid: boolean;
  can_post: boolean;
  errors: string[];
}

// ============================================================================
// DROPDOWN & MINIMAL DTOs
// ============================================================================

/**
 * Minimal DTO for dropdown selection
 */
export interface GLJournalVoucherDropdown {
  id: number;
  transaction_number: string;
  trans_date: string;
  description?: string | null;
  status: JournalStatus;
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing journal vouchers
 */
export interface GLJournalVoucherQueryParams {
  page?: number;
  per_page?: number | 'all';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  include_deleted?: boolean;
  only_deleted?: boolean;
  status?: JournalStatus;
  trans_date_from?: string; // ISO date string
  trans_date_to?: string; // ISO date string
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk create request
 */
export interface BulkCreateGLJournalVoucherRequest {
  items: CreateGLJournalVoucherRequest[];
}

/**
 * Bulk update request
 */
export interface BulkUpdateGLJournalVoucherRequest {
  items: Array<{
    id: number;
    data: UpdateGLJournalVoucherRequest;
  }>;
}

/**
 * Bulk action request (for delete/restore)
 */
export interface BulkActionGLJournalVoucherRequest {
  ids: number[];
}
