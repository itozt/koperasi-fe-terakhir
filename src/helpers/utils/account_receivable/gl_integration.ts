// GL Integration Type Definitions for Account Receivable Module

export type GLStatus = 'not_posted' | 'pending' | 'posted' | 'failed';

export interface GLJournalInfo {
  status: GLStatus;
  journal_code?: string;
  journal_id?: number;
  error?: string;
  posted_at?: string;
  last_retry_at?: string;
  retry_count?: number;
}

export interface GLAccountBreakdown {
  coa_number: string;
  coa_name: string;
  debit: number;
  credit: number;
}

export interface InvoiceWithGL {
  gl_journal?: GLJournalInfo;
  gl_account_breakdown?: GLAccountBreakdown[];
}

export interface GLPostingResponse {
  success: boolean;
  message: string;
  data?: {
    journal_code?: string;
    journal_id?: number;
    posted_at?: string;
  };
  error?: string;
}
