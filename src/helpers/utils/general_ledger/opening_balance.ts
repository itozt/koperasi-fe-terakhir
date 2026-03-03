/**
 * Opening Balance Entity
 * Represents opening balances for accounts at the start of an accounting period
 * Per PERIOD_API.md: Opening balances are per-period, not per-fiscal-year
 */

export interface OpeningBalance {
  id: number;
  tenant_id?: number;
  accounting_period_id: number;
  accounting_period_name?: string;
  coa_id: number;
  coa_number?: string;
  coa_name?: string;
  normal_balance?: string; // "Debit" or "Credit"
  balance: string; // Single balance field as per API
  description?: string | null;
  is_deleted?: boolean; // Soft delete tracking
  created_at?: string | Date;
  updated_at?: string | Date;
}

export interface OpeningBalanceMini {
  id: number;
  accounting_period_id: number;
  coa_id: number;
  balance: string;
}

export interface CreateOpeningBalancePayload {
  accounting_period_id: number;
  coa_id: number;
  balance: string;
  description?: string | null;
}

export interface UpdateOpeningBalancePayload {
  balance?: string;
  description?: string | null;
}

export interface BulkCreateOpeningBalancePayload {
  items: Array<{
    accounting_period_id: number;
    coa_id: number;
    balance: string;
    description?: string | null;
  }>;
}

export interface BulkUpdateOpeningBalancePayload {
  items: Array<{
    id: number;
    balance?: string;
    description?: string | null;
  }>;
}

export interface BulkDeleteOpeningBalancePayload {
  ids: number[];
  hard?: boolean;
}

// Single Carry Forward Types
export interface CarryForwardPayload {
  from_period_id: number;
  to_period_id: number;
}

export interface CarryForwardResponse {
  status: boolean;
  message: string;
  data: OpeningBalance[];
}

// Bulk Carry Forward Types
export interface BulkCarryForwardItem {
  from_period_id: number;
  to_period_id: number;
}

export interface BulkCarryForwardPayload {
  items: BulkCarryForwardItem[];
}

export interface BulkCarryForwardResultItem {
  from_period_id: number;
  to_period_id: number;
  success: boolean;
  error: string;
  result: OpeningBalance[];
}

export interface BulkCarryForwardResponseData {
  success_count: number;
  failure_count: number;
  items: BulkCarryForwardResultItem[];
}

export interface BulkCarryForwardResponse {
  status: boolean;
  message: string;
  data: BulkCarryForwardResponseData;
}

export interface OpeningBalanceSummary {
  period_id: number;
  period_name: string;
  total_accounts: number;
  total_debit: string;
  total_credit: string;
  is_balanced: boolean;
}

export const openingBalanceInitialState: Omit<OpeningBalance, 'id'> = {
  accounting_period_id: 0,
  coa_id: 0,
  balance: '0',
  description: null,
};

/**
 * Format balance for display
 */
export function formatBalance(balance: string | number): string {
  const numBalance =
    typeof balance === 'string' ? parseFloat(balance) : balance;
  return numBalance.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
