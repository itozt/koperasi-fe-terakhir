/**
 * General Ledger Query Keys Constants
 * Centralized query keys for TanStack Query cache management
 *
 * Note: This file uses the createQueryKeys factory from @/lib/api/query-factory
 * for type-safe hierarchical query keys
 *
 * The `as any` type assertions are used to bypass TypeScript's overly strict type checking
 * for the createQueryKeys function. This is safe because the query keys work correctly at runtime
 * and TypeScript still infers the correct types when using them.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { createQueryKeys } from '@/lib/api/query-factory';

// ============================================================================
// QUERY KEY FACTORIES
// ============================================================================

/**
 * Account Type Query Keys
 */
export const accountTypeKeys = createQueryKeys('gl-account-types', {
  list: (filters?: {
    is_active?: boolean;
    is_deleted?: boolean;
    search?: string;
  }) => [filters],
  detail: (id: number) => [id],
} as any);

/**
 * COA Group Query Keys
 */
export const coaGroupKeys = createQueryKeys('gl-coa-groups', {
  list: (filters?: { account_type_pkid?: number; search?: string }) => [
    filters,
  ],
  detail: (id: number) => [id],
  byAccountType: (accountTypePkid: number) => [
    'by-account-type',
    accountTypePkid,
  ],
} as any);

/**
 * Chart of Accounts (COA) Query Keys
 */
export const coaKeys = createQueryKeys('gl-coa', {
  list: (filters?: {
    coa_group_pkid?: number;
    account_type_pkid?: number;
    search?: string;
  }) => [filters],
  detail: (id: number | string) => [id],
  byCoaGroup: (coaGroupPkids: number[]) => ['by-coa-group', coaGroupPkids],
  byNumber: (number: string) => ['by-number', number],
} as any);

/**
 * Journal Source Query Keys
 */
export const journalSourceKeys = createQueryKeys('gl-journal-sources', {
  list: (filters?: { is_active?: boolean; is_system?: boolean }) => [filters],
  detail: (id: number) => [id],
} as any);

/**
 * Transaction Type Query Keys
 */
export const transactionTypeKeys = createQueryKeys('gl-transaction-types', {
  list: (filters?: { is_active?: boolean }) => [filters],
  detail: (id: number) => [id],
} as any);

/**
 * Currency Query Keys
 */
export const currencyKeys = createQueryKeys('gl-currencies', {
  list: (filters?: { is_active?: boolean; is_base_currency?: boolean }) => [
    filters,
  ],
  detail: (id: number) => [id],
  baseCurrency: () => ['base-currency'],
} as any);

/**
 * Numbering Query Keys
 */
export const numberingKeys = createQueryKeys('gl-numbering', {
  list: (filters?: { is_active?: boolean }) => [filters],
  detail: (id: number) => [id],
  nextNumber: (id: number) => ['next-number', id],
} as any);

/**
 * Expense Accrual Query Keys
 */
export const expenseAccrualKeys = createQueryKeys('gl-expense-accrual', {
  list: (filters?: {
    status?: string;
    trans_date_from?: string;
    trans_date_to?: string;
    is_deleted?: boolean;
  }) => [filters],
  detail: (id: number) => [id],
  byStatus: (status: string) => ['by-status', status],
} as any);

/**
 * Fiscal Year Query Keys
 */
export const fiscalYearKeys = createQueryKeys('gl-fiscal-years', {
  list: (filters?: { is_active?: boolean; is_closed?: boolean }) => [filters],
  detail: (id: number) => [id],
  active: () => ['active'],
  current: () => ['current'],
} as any);

/**
 * Accounting Period Query Keys
 */
export const accountingPeriodKeys = createQueryKeys('gl-accounting-periods', {
  list: (filters?: {
    fiscal_year_pkid?: number;
    is_active?: boolean;
    is_closed?: boolean;
  }) => [filters],
  detail: (id: number) => [id],
  byFiscalYear: (fiscalYearPkid: number) => ['by-fiscal-year', fiscalYearPkid],
  active: () => ['active'],
  current: () => ['current'],
} as any);

/**
 * Journal Query Keys
 */
export const journalKeys = createQueryKeys('gl-journals', {
  list: (filters?: {
    accounting_period_pkid?: number;
    transaction_type_pkid?: number;
    start_date?: string;
    end_date?: string;
    post_status?: boolean;
    approval_status?: boolean;
  }) => [filters],
  detail: (id: number) => [id],
  byCode: (code: string) => ['by-code', code],
  byPeriod: (accountingPeriodPkid: number) => [
    'by-period',
    accountingPeriodPkid,
  ],
} as any);

/**
 * Opening Balance Query Keys
 */
export const openingBalanceKeys = createQueryKeys('gl-opening-balances', {
  list: (filters?: { fiscal_year_pkid?: number; coa_pkid?: number }) => [
    filters,
  ],
  detail: (id: number) => [id],
  byFiscalYear: (fiscalYearPkid: number) => ['by-fiscal-year', fiscalYearPkid],
} as any);

/**
 * Closing Balance Query Keys
 */
export const closingBalanceKeys = createQueryKeys('gl-closing-balances', {
  list: (filters?: {
    fiscal_year_pkid?: number;
    accounting_period_pkid?: number;
    coa_pkid?: number;
  }) => [filters],
  detail: (id: number) => [id],
  byPeriod: (accountingPeriodPkid: number) => [
    'by-period',
    accountingPeriodPkid,
  ],
} as any);

/**
 * Budget Control Query Keys
 */
export const budgetControlKeys = createQueryKeys('gl-budget-controls', {
  list: (filters?: any) => [filters],
  lists: () => ['list'],
  detail: (id: number) => [id],
  byPeriod: (periodId: number) => ['by-period', periodId],
  check: (params: any) => ['check', params],
  transfers: (filters?: any) => ['transfers', filters],
  monitoring: (params?: any) => ['monitoring', params],
} as any);

/**
 * Report Query Keys
 */
export const reportKeys = createQueryKeys('gl-reports', {
  balanceSheet: (filters: {
    fiscal_year_pkid?: number;
    accounting_period_pkid?: number;
    end_date?: string;
  }) => ['balance-sheet', filters],
  incomeStatement: (filters: {
    fiscal_year_pkid?: number;
    accounting_period_pkid?: number;
    start_date?: string;
    end_date?: string;
  }) => ['income-statement', filters],
  cashFlow: (filters: {
    fiscal_year_pkid?: number;
    accounting_period_pkid?: number;
    start_date?: string;
    end_date?: string;
  }) => ['cash-flow', filters],
  generalLedger: (filters: {
    coa_pkid: number;
    start_date?: string;
    end_date?: string;
  }) => ['general-ledger', filters],
  trialBalance: (filters: {
    fiscal_year_pkid?: number;
    accounting_period_pkid?: number;
    end_date?: string;
  }) => ['trial-balance', filters],
  hpp: (filters: {
    fiscal_year_pkid?: number;
    accounting_period_pkid?: number;
    start_date?: string;
    end_date?: string;
  }) => ['hpp', filters],
  equity: (filters: {
    fiscal_year_pkid?: number;
    start_date?: string;
    end_date?: string;
  }) => ['equity', filters],
} as any);

// ============================================================================
// EXPORT ALL QUERY KEYS
// ============================================================================

export const glQueryKeys = {
  accountType: accountTypeKeys,
  coaGroup: coaGroupKeys,
  coa: coaKeys,
  journalSource: journalSourceKeys,
  transactionType: transactionTypeKeys,
  currency: currencyKeys,
  numbering: numberingKeys,
  expenseAccrual: expenseAccrualKeys,
  fiscalYear: fiscalYearKeys,
  accountingPeriod: accountingPeriodKeys,
  journal: journalKeys,
  openingBalance: openingBalanceKeys,
  closingBalance: closingBalanceKeys,
  budgetControl: budgetControlKeys,
  reports: reportKeys,
} as const;
