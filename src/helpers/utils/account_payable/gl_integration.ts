// GL Integration Type Definitions for Account Payable Module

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
