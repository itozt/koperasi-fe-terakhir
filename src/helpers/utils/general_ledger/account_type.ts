/**
 * Account Type Entity
 * Represents different types of accounts (Asset, Liability, Equity, Revenue, Expense)
 */

export interface CoaGroupInfo {
  id: number;
  name: string;
  code: string;
}

export interface CoaInfo {
  id: number;
  name: string;
  number: string;
  normal_balance?: string;
}

export interface AccountTypeMini {
  id: string;
  name_id: string;
  normal_balance?: 'DEBIT' | 'CREDIT';
}

export interface AccountTypeDropdown {
  id: string;
  name_id: string;
  // some dropdowns might expect label/value alias, but usually mapped in component
}

export interface AccountType {
  id: string; // Changed to string to match SQL (e.g., 'CASH_BANK')
  pkid?: number;
  tenant_id?: number;
  name_id: string; // Name in Indonesian (e.g., 'Kas & Bank')
  report_type: 'BALANCE_SHEET' | 'INCOME_STATEMENT'; // Report category
  normal_balance: 'DEBIT' | 'CREDIT'; // Normal balance type
  allow_multicurrency: boolean; // Can use foreign currency
  subledger_requirement: 'NONE' | 'CUSTOMER' | 'VENDOR' | 'FIXED_ASSET'; // Required subledger
  is_cash_bank: boolean; // Shows in payment module
  is_closed_at_year_end: boolean; // Close at year end (Income Statement accounts)
  description?: string;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
  // Associations
  coa_groups?: CoaGroupInfo[];
  coas?: CoaInfo[];
}

export interface CreateAccountTypeRequest {
  id: string; // e.g., 'CUSTOM_ASSET_TYPE'
  name_id: string;
  report_type: 'BALANCE_SHEET' | 'INCOME_STATEMENT';
  normal_balance: 'DEBIT' | 'CREDIT';
  allow_multicurrency: boolean;
  subledger_requirement: 'NONE' | 'CUSTOMER' | 'VENDOR' | 'FIXED_ASSET';
  is_cash_bank: boolean;
  is_closed_at_year_end: boolean;
  description?: string;
}

export interface UpdateAccountTypeRequest {
  name_id?: string;
  report_type?: 'BALANCE_SHEET' | 'INCOME_STATEMENT';
  normal_balance?: 'DEBIT' | 'CREDIT';
  allow_multicurrency?: boolean;
  subledger_requirement?: 'NONE' | 'CUSTOMER' | 'VENDOR' | 'FIXED_ASSET';
  is_cash_bank?: boolean;
  is_closed_at_year_end?: boolean;
  description?: string;
}

export interface BulkUpdateAccountTypeItem {
  id: string;
  data: UpdateAccountTypeRequest;
}

export const accountTypeInitialState: Partial<AccountType> = {
  id: '',
  name_id: '',
  report_type: 'BALANCE_SHEET',
  normal_balance: 'DEBIT',
  allow_multicurrency: false,
  subledger_requirement: 'NONE',
  is_cash_bank: false,
  is_closed_at_year_end: false,
  description: '',
  is_deleted: false,
};

// Common Account Type Codes (matching SQL id values)
export const ACCOUNT_TYPE_CODES = {
  CASH_BANK: 'CASH_BANK',
  ACCOUNT_RECEIVABLE: 'ACCOUNT_RECEIVABLE',
  INVENTORY: 'INVENTORY',
  OTHER_CURRENT_ASSET: 'OTHER_CURRENT_ASSET',
  FIXED_ASSET: 'FIXED_ASSET',
  ACCUMULATED_DEPRECIATION: 'ACCUMULATED_DEPRECIATION',
  OTHER_ASSET: 'OTHER_ASSET',
  ACCOUNT_PAYABLE: 'ACCOUNT_PAYABLE',
  OTHER_CURRENT_LIABILITY: 'OTHER_CURRENT_LIABILITY',
  LONG_TERM_LIABILITY: 'LONG_TERM_LIABILITY',
  EQUITY: 'EQUITY',
  REVENUE: 'REVENUE',
  COGS: 'COGS',
  EXPENSE: 'EXPENSE',
  OTHER_EXPENSE: 'OTHER_EXPENSE',
  OTHER_INCOME: 'OTHER_INCOME',
} as const;

export type AccountTypeCode =
  (typeof ACCOUNT_TYPE_CODES)[keyof typeof ACCOUNT_TYPE_CODES];

export interface BulkOperationResult {
  id: string;
  success: boolean;
  error?: string;
}

export interface BulkOperationResponse {
  total_requested: number;
  total_success: number;
  total_failed: number;
  results: BulkOperationResult[];
}
