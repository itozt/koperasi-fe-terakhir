import { JournalDetailProperty } from '@/helpers/utils/general_ledger/journalDetail';

// ============================================================================
// DOCUMENT PROPERTY
// ============================================================================

export interface JournalDocumentProperty {
  id?: number;
  cloudinary_public_id: string;
  cloudinary_url: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  file_size_kb?: number;
  description: string;
  sequence: number;
  is_image?: boolean;
  is_pdf?: boolean;
  // Temporary field for file picker (not sent to API)
  _file?: File;
}

// ============================================================================
// JOURNAL PROPERTY (Form State)
// ============================================================================

export interface JournalProperty {
  // Header fields (aligned with new API)
  transaction_number: string;
  trans_date: string; // ISO format
  source_transaction_type: string;
  source_transaction_id: number | null;
  description: string;
  status: 'DRAFT' | 'POSTED' | 'VOID';
  numbering_format_id: number | null;
  department_id: number | null;
  branch_id: number | null;

  // Details array
  details: JournalDetailProperty[];

  // Documents array (NEW)
  documents: JournalDocumentProperty[];

  // Legacy fields (kept for backward compatibility, will be deprecated)
  /** @deprecated Use transaction_number instead */
  code?: string | null;
  /** @deprecated Use description instead */
  ref?: string | null;
  /** @deprecated Use trans_date instead */
  post_date?: Date | null;
  /** @deprecated Use description instead */
  notes?: string | null;
  /** @deprecated Calculated from details */
  amount?: number | null;
  /** @deprecated Not used in new API */
  approval_status?: boolean | null;
  /** @deprecated Use status field instead */
  post_status?: boolean | null;
  /** @deprecated Not used in new API */
  accounting_period_id?: number | null;
  /** @deprecated Use numbering_format_id instead */
  numbering_id?: number | null;
  /** @deprecated Not used in new API */
  work_centre_id?: number | null;
  /** @deprecated Use source_transaction_type instead */
  transaction_type_id?: number | null;
  /** @deprecated Not used in new API */
  journal_source_id?: number | null;
  /** @deprecated Not used in new API */
  idempotency_key?: string | null;
  /** @deprecated Use source_transaction_type instead */
  source_module?: string | null;
  /** @deprecated Use source_transaction_type instead */
  source_doc_type?: string | null;
  /** @deprecated Use source_transaction_id instead */
  source_doc_id?: number | null;

  // Form UI state
  is_auto_number?: boolean;
  /** @deprecated Use documents array instead */
  attachments?: Array<{ id?: string; name: string; size: number; file?: File }>;
}

export const journalInitialState: JournalProperty = {
  // New API fields
  transaction_number: '',
  trans_date: new Date().toISOString(),
  source_transaction_type: 'JV', // Default to Journal Voucher
  source_transaction_id: null,
  description: '',
  status: 'DRAFT',
  numbering_format_id: null,
  department_id: null,
  branch_id: null,
  details: [],
  documents: [],

  // Form UI state
  is_auto_number: true,

  // Legacy fields (for backward compatibility)
  code: null,
  ref: null,
  post_date: null,
  notes: null,
  amount: null,
  approval_status: null,
  post_status: null,
  accounting_period_id: null,
  numbering_id: null,
  work_centre_id: null,
  transaction_type_id: null,
  journal_source_id: null,
  attachments: [],
};

/**
 * Journal Entity (Full Data)
 * Complete entity with metadata from API response
 */
export interface Journal extends Omit<JournalProperty, 'JournalDetails'> {
  id: number;
  pkid?: number;
  tenant_id?: number;
  details: import('@/helpers/utils/general_ledger/journalDetail').JournalDetailProperty[];
  JournalDetails?: import('@/helpers/utils/general_ledger/journalDetail').JournalDetailProperty[];
  // Additional fields from API response
  total_debit: string;
  total_credit: string;
  total_amount: string;
  is_balanced?: boolean;
  is_reversing?: boolean;
  reversed_journal_id?: number | null;
  reversed_journal_code?: string | null;
  accounting_period_name?: string | null;
  transaction_type_name?: string;
  numbering_code?: string | null;
  numbering_name?: string | null;
  journal_source_code?: string | null;
  journal_source_name?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  is_deleted: boolean;
}
