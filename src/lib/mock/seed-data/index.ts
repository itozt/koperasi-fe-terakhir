/**
 * Mock Data/**
 * Seed Data Index
 * Barrel export for all seed data
 */

export { accountTypesSeedData as ACCOUNT_TYPE_SEED_DATA } from './account-types';
export { COA_SEED_DATA } from './coas';
export { CURRENCY_SEED_DATA } from './currencies';
export {
  ALL_MODULE_CATEGORIES,
  MODULE_CATEGORY_LABELS,
  type ModuleCategory,
  TRANSACTION_TYPE_SEED_DATA,
  type TransactionType,
} from './transaction-types';

// Numbering
export {
  AUTO_NUMBER_TYPE_LABELS,
  type AutoNumberType,
  COMPONENT_TYPE_LABELS,
  COMPONENT_TYPE_PREVIEWS,
  generateNumberPreview,
  monthToRoman,
  type Numbering,
  NUMBERING_COLLECTION_KEY,
  NUMBERING_COUNTER_COLLECTION_KEY,
  NUMBERING_COUNTER_SEED_DATA,
  NUMBERING_DETAIL_COLLECTION_KEY,
  NUMBERING_DETAIL_SEED_DATA,
  NUMBERING_SEED_DATA,
  type NumberingComponentType,
  type NumberingCounter,
  type NumberingDetail,
} from './numbering';

// Expense Accrual
export {
  type ApprovalStatus,
  calculateBalance,
  enrichExpenseAccrualWithDetails,
  EXPENSE_ACCRUAL_COLLECTION_KEY,
  EXPENSE_ACCRUAL_DETAIL_COLLECTION_KEY,
  EXPENSE_ACCRUAL_DETAIL_SEED_DATA,
  EXPENSE_ACCRUAL_SEED_DATA,
  type ExpenseAccrual,
  type ExpenseAccrualDetail,
  type ExpenseAccrualStatus,
  getApprovalStatusLabel,
  getStatusLabel,
} from './expense-accrual';

// Journal Voucher
export {
  enrichJournalWithDetails,
  getJournalStatusConfig,
  getJournalStatusLabel,
  isJournalBalanced,
  JOURNAL_DETAIL_COLLECTION_KEY,
  JOURNAL_DETAIL_SEED_DATA,
  JOURNAL_VOUCHER_COLLECTION_KEY,
  JOURNAL_VOUCHER_SEED_DATA,
  type JournalDetail,
  type JournalStatus,
  type JournalVoucher,
  type SubsidiaryType,
} from './journals';

// Subsidiaries
export { CUSTOMER_SEED_DATA } from './customers';
export { EMPLOYEE_SEED_DATA } from './employees';
export { SUPPLIER_SEED_DATA } from './suppliers';

// Budget Control
export {
  BUDGET_TARGET_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_SEED_DATA,
  BUDGET_TARGET_SEED_DATA,
  BUDGET_TRANSFER_COLLECTION_KEY,
  BUDGET_TRANSFER_SEED_DATA,
  type BudgetScopeType,
  type BudgetStatusType,
  type BudgetTarget,
  type BudgetTargetDetail,
  type BudgetTransfer,
  calculateAdjustedBudget,
  calculateRemainingBudget,
  calculateTransferIn,
  calculateTransferOut,
  calculateVariancePercent,
  enrichBudgetWithDetails,
  getBudgetStatus,
  getBudgetStatusColor,
  getBudgetStatusLabel,
} from './budget-control';

// Period End (End of Month)
export {
  calculateUnrealizedGainLoss,
  canClosePeriod,
  type CreatePeriodEndPayload,
  DEPRECIATION_ASSETS_SEED_DATA,
  type DepreciationAsset,
  enrichPeriodEndWithRates,
  FOREX_ACCOUNTS_SEED_DATA,
  type ForexAccount,
  formatPeriodDisplay,
  generatePeriodEndNumber,
  getLastDayOfMonth,
  getMonthName,
  getPeriodEndStatusConfig,
  PERIOD_END_COLLECTION_KEY,
  PERIOD_END_EXCHANGE_RATE_COLLECTION_KEY,
  PERIOD_END_EXCHANGE_RATE_SEED_DATA,
  PERIOD_END_SEED_DATA,
  type PeriodEnd,
  type PeriodEndExchangeRate,
  type PeriodEndStatus,
} from './period-end';
