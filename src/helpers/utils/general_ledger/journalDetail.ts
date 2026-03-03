// ============================================================================
// JOURNAL DETAIL PROPERTY (Form State)
// ============================================================================

export interface JournalDetailProperty {
  // Core fields (aligned with new API)
  sequence: number;
  account_id: number;
  debit_amount: string; // Decimal as string
  credit_amount: string; // Decimal as string
  currency_id: number;
  exchange_rate: string; // Decimal as string
  prime_amount: string; // Decimal as string
  base_amount: string; // Decimal as string
  subsidiary_type?: string | null;
  subsidiary_id?: number | null;
  memo?: string | null;

  // UI Helper fields (not sent to API)
  account_name?: string;
  account_code?: string;
  currency_code?: string;

  // Legacy fields (for backward compatibility) - all optional
  /** @deprecated Use account_id instead */
  coa_id?: number;
  /** @deprecated Use account_id instead */
  chart?: number | null;
  /** @deprecated Use account_id instead */
  chart_of_account_id?: number | null;
  /** @deprecated Use debit_amount instead */
  debit?: number | string | null;
  /** @deprecated Use credit_amount instead */
  credit?: number | string | null;
  /** @deprecated Use debit_amount instead */
  debit_curr?: number | string | null;
  /** @deprecated Use credit_amount instead */
  credit_curr?: number | string | null;
  /** @deprecated Use exchange_rate instead */
  rate?: number | string | null;
  /** @deprecated Use memo instead */
  description?: string | null;
  /** @deprecated Use account_code instead */
  coa_number?: string;
  /** @deprecated Use account_name instead */
  coa_name?: string;
  /** @deprecated Check account type from account relation */
  coa_account_type?: string;
  /** @deprecated Use sequence instead */
  line_number?: number;
  /** @deprecated Use account_name instead */
  name?: string;
  /** @deprecated Use account_code instead */
  number?: string;
  /** @deprecated For backward compatibility */
  id?: number;
}

// ============================================================================
// JOURNAL DETAIL ENTITY (Full Data from API)
// ============================================================================

export interface JournalDetail extends JournalDetailProperty {
  id: number;
  journal_voucher_id: number;
  created_at: string;
  // Relations from API
  account?: {
    id: number;
    account_no: string;
    name: string;
  };
  currency?: {
    id: number;
    code: string;
    name: string;
    symbol: string;
  };
}

// ============================================================================
// INITIAL STATE
// ============================================================================

export const journalDetailInitialState: JournalDetailProperty = {
  sequence: 1,
  account_id: 0,
  debit_amount: '0',
  credit_amount: '0',
  currency_id: 50, // Default IDR
  exchange_rate: '1',
  prime_amount: '0',
  base_amount: '0',
  subsidiary_type: null,
  subsidiary_id: null,
  memo: null,

  // Legacy fields - initialize for backward compatibility
  coa_id: 0,
  chart: null,
  chart_of_account_id: null,
  debit: 0,
  credit: 0,
  debit_curr: 0,
  credit_curr: 0,
  rate: 1,
  description: null,
  coa_number: '',
  coa_name: '',
  line_number: 1,
  name: '',
  number: '',
};
