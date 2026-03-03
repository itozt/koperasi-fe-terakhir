/**
 * General Ledger Type Definitions
 * Barrel export for all GL types and utilities
 */

// Account Type
export type {
  AccountType,
  AccountTypeCode,
  AccountTypeDropdown,
  AccountTypeMini,
  BulkUpdateAccountTypeItem,
  CoaGroupInfo,
  CoaInfo,
  CreateAccountTypeRequest,
  UpdateAccountTypeRequest,
} from './account_type';
export { ACCOUNT_TYPE_CODES, accountTypeInitialState } from './account_type';

// Balances
export * from './closing_balance';
export * from './opening_balance';

// Budget
export * from './budget_control';

// Chart of Accounts (COA)
export * from './coaGroup';

// Currency & Transaction
// Currency & Transaction
export type { Currency, CurrencyCode, CurrencyProperty } from './currency';
export {
  CURRENCY_CODES,
  CurrencyInitialState as currencyInitialState,
} from './currency';
export type {
  TransactionType,
  TransactionTypeName as TransactionTypeCode, // Alias for backward compatibility if needed
  TransactionTypeProperty,
} from './transaction_type';
export {
  TRANSACTION_TYPE_NAMES as TRANSACTION_TYPE_CODES, // Alias for backward compatibility if needed
  TransactionTypeInitialState as transactionTypeInitialState,
} from './transaction_type';

// Data Processing & Manufacturing
export * from './dataProcessing';
export * from './overheadManufacture';

// Fiscal Management
export * from './accounting_period';
export * from './fiscal_year';

// General Ledger
export * from './general_ledger';

// Journals
export * from './journal';
export type {
  CreateJournalSourcePayload,
  CreateJournalSourceRequest,
  JournalSource,
  JournalSourceCode,
  JournalSourceMini,
  JournalSourceProperty,
  UpdateJournalSourcePayload,
} from './journal_source';
export {
  JOURNAL_SOURCE_CODES,
  journalSourceInitialState,
} from './journal_source';

// Export BulkOperationResponse from one source (e.g. journal_source) to be available globally
export type { BulkOperationResponse } from './journal_source';
export * from './journalDetail';

// Numbering
export type {
  Numbering,
  NumberingDropdown,
  NumberingProperty,
} from './numbering';
export {
  generateNumberPreview,
  NUMBERING_PLACEHOLDERS,
  NUMBERING_TYPES,
  NumberingInitialState as numberingInitialState,
} from './numbering';

// Reports
export * from './balanceSheetReport';
export * from './cashFlowReport';
export * from './equityReport';
export * from './hppReport';
export * from './incomeStatementReport';
export * from './reports';

export interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}
