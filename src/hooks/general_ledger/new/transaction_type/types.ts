/**
 * Transaction Type TypeScript Type Definitions
 * Based on backend DTOs from erp-gl/internal/core/contracts/transaction_type_contracts.go
 *
 * NOTE: Transaction Types are READ-ONLY master data
 * - No CREATE, UPDATE, or DELETE operations
 * - No audit fields (created_at, updated_at)
 * - No soft delete support
 */

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

/**
 * Module Category constants
 * Defines which module/area a transaction type belongs to
 */
export type ModuleCategory =
  | 'GENERAL_LEDGER'
  | 'SALES'
  | 'PURCHASE'
  | 'CASH_BANK'
  | 'EXPENSE'
  | 'BUDGET'
  | 'PERIOD_END'
  | 'INVENTORY'
  | 'FIXED_ASSET'
  | 'TAX'
  | 'HR'
  | 'MASTER_DATA';

/**
 * Transaction Type ID constants
 */
export const TRANSACTION_TYPE_IDS = {
  JV: 'JV', // Journal Voucher
  SI: 'SI', // Sales Invoice
  SR: 'SR', // Sales Return
  PI: 'PI', // Purchase Invoice
  PR: 'PR', // Purchase Return
  BVC: 'BVC', // Bank Voucher
  CVC: 'CVC', // Cash Voucher
  EXP: 'EXP', // Expense Accrual
  BTF: 'BTF', // Budget Transfer
  PE: 'PE', // Period End
  PED: 'PED', // Period End Depreciation
  PEU: 'PEU', // Period End Unrealized
} as const;

export type TransactionTypeId =
  (typeof TRANSACTION_TYPE_IDS)[keyof typeof TRANSACTION_TYPE_IDS];

// ============================================================================
// MAIN ENTITY
// ============================================================================

/**
 * Transaction Type entity
 * READ-ONLY master data - no audit fields
 */
export interface TransactionType {
  id: string;
  name: string;
  module_category: ModuleCategory;
  is_active: boolean;
}

// ============================================================================
// DROPDOWN & MINIMAL DTOs
// ============================================================================

/**
 * Minimal DTO for dropdown selection
 */
export interface TransactionTypeDropdown {
  id: string;
  name: string;
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing transaction types
 */
export interface TransactionTypeQueryParams {
  page?: number;
  per_page?: number | 'all';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  module_category?: ModuleCategory;
}
