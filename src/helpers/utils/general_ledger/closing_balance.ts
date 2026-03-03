/**
 * Closing Balance Entity
 * Represents end-of-period closing balances with transaction summary
 * Per PERIOD_API.md Section 4: Auto-calculated during period close
 */

export interface ClosingBalance {
  id: number;
  tenant_id?: number;
  accounting_period_id: number;
  accounting_period_name?: string;
  coa_id: number;
  coa_number?: string;
  coa_name?: string;
  normal_balance?: string; // "Debit" or "Credit"
  date?: string | Date;
  balance_start: string; // Opening balance
  in: string; // Total Debit (or Credit for Liability/Equity)
  out: string; // Total Credit (or Debit for Liability/Equity)
  balance_end: string; // Calculated ending balance
  net_change?: string; // balance_end - balance_start
  is_deleted?: boolean; // Soft delete tracking
  created_at?: string | Date;
  updated_at?: string | Date;
}

export interface ClosingBalanceMini {
  id: number;
  accounting_period_id?: number;
  accounting_period_name?: string;
  coa_id?: number;
  coa_number?: string;
  coa_name?: string;
  balance_start: string;
  balance_end: string;
}

// CRUD Payloads
export interface CreateClosingBalancePayload {
  accounting_period_id: number;
  coa_id: number;
  balance_start: string;
  in: string;
  out: string;
  balance_end: string;
}

export interface UpdateClosingBalancePayload {
  balance_end?: string;
}

// Bulk Operation Payloads
export interface BulkCreateClosingBalancePayload {
  accounting_period_id: number;
  balances: Array<{
    coa_id: number;
    date?: string;
    balance_start?: string; // Optional in API docs but likely needed
    in?: string;
    out?: string;
    balance_end: string;
  }>;
}

export interface BulkUpdateClosingBalancePayload {
  items: Array<{
    id: number;
    balance_end?: string;
  }>;
}

// Legacy payloads (keep for backward compatibility)
export interface CalculateClosingBalancePayload {
  accounting_period_id: number;
}

export interface ClosingProcessPayload {
  accounting_period_id: number;
  closed_by?: number;
}

export const closingBalanceInitialState: Omit<
  ClosingBalance,
  'id' | 'balance_start' | 'in' | 'out' | 'balance_end'
> = {
  accounting_period_id: 0,
  coa_id: 0,
};

/**
 * Parse balance value to number
 */
export function parseBalanceValue(balance: string | number): number {
  if (typeof balance === 'number') return balance;
  return parseFloat(balance) || 0;
}

/**
 * Format balance for display
 */
export function formatClosingBalance(balance: string | number): string {
  const numBalance = parseBalanceValue(balance);
  return numBalance.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
