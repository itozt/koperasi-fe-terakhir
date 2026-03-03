import { GLJournalVoucher } from '../journal/types';

export interface PeriodEnd {
  id: number;
  company_id: number;
  transaction_number: string;
  period_year: number;
  period_month: number;
  status: string; // "OPEN", "CLOSED", "LOCKED"
  lock_date: string | null;
  closed_at: string | null;
  closed_by: string | null;
  notes: string | null;
  depreciation_journal_number: string | null;
  unrealized_journal_number: string | null;
  depreciation_journal?: GLJournalVoucher;
  unrealized_journal?: GLJournalVoucher;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface PeriodEndValidationResult {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  accounts_to_depreciate: number;
  accounts_to_revalue: number;
}

export interface CreatePeriodEndRequest {
  period_year: number;
  period_month: number;
  notes?: string;
  options?: Record<string, unknown>;
}

export interface PeriodEndSummary {
  period_end_id: number;
  total_journal_entries: number;
  total_depreciation_entries: number;
  total_revaluation_entries: number;
  summary_data: unknown;
}

export interface PeriodEndQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  period_year?: number;
  period_month?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  only_actve?: boolean;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface UpdatePeriodEndRequest {
  notes?: string;
}

// ============================================================================
// CLOSING BALANCE TYPES
// ============================================================================

export interface ClosingBalance {
  id: number;
  company_id: number;
  accounting_period_id: number;
  coa_id: number;
  balance_start: string; // decimal string
  in: string; // decimal string
  out: string; // decimal string
  balance_end: string; // decimal string
  date: string;
  created_at: string;
  updated_at: string;
  // Relations
  coa_number?: string;
  accounting_period_name?: string;
}

export interface CreateClosingBalanceRequest {
  coa_id: number;
  balance_start: string;
  in: string;
  out: string;
  balance_end: string;
  date: string;
}

export interface BulkCreateClosingBalancePayload {
  accounting_period_id: number;
  balances: CreateClosingBalanceRequest[];
}

export interface UpdateClosingBalanceRequest {
  balance_end: string;
}

export interface BulkUpdateClosingBalanceItem {
  id: number;
  balance_end: string;
}

export interface BulkUpdateClosingBalancePayload {
  items: BulkUpdateClosingBalanceItem[];
}
