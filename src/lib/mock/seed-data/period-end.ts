/**
 * Period End Seed Data
 * Implements Accurate.id-style End of Month processing
 * Generates PED (Depreciation) and PEU (Unrealized Gain/Loss) journals
 */

import { CheckCircle, Clock, XCircle } from 'lucide-react';

// ============================================================================
// TYPES & ENUMS
// ============================================================================

/**
 * Period End Status
 * CLOSED = Successfully processed and locked
 * OPEN = Rolled back / reopened
 */
export type PeriodEndStatus = 'CLOSED' | 'OPEN';

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Period End - End of Month process record
 */
export interface PeriodEnd {
  id: number;
  transaction_number: string; // e.g., "PE.2026.01"
  period_month: number; // 1-12
  period_year: number;
  status: PeriodEndStatus;

  // Links to auto-generated journals
  depreciation_journal_id: number | null; // FK to JournalVoucher (PED type)
  unrealized_journal_id: number | null; // FK to JournalVoucher (PEU type)

  // Denormalized for display
  depreciation_journal_number?: string;
  unrealized_journal_number?: string;

  // Lock date (last day of period)
  lock_date: string; // ISO date

  // Meta
  is_deleted: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;

  // Computed for UI
  exchange_rates?: PeriodEndExchangeRate[];
  depreciation_total?: number;
  unrealized_total?: number;
}

/**
 * Period End Exchange Rate - Snapshot of rates used during period end
 */
export interface PeriodEndExchangeRate {
  id: number;
  period_end_id: number;
  currency_id: number;
  currency_code: string;
  currency_name?: string;
  rate: number; // Rate against base currency (IDR)
}

/**
 * Create Period End Payload
 */
export interface CreatePeriodEndPayload {
  period_month: number;
  period_year: number;
  exchange_rates: {
    currency_id: number;
    code: string;
    rate: number;
  }[];
}

// ============================================================================
// COLLECTION KEYS
// ============================================================================

export const PERIOD_END_COLLECTION_KEY = 'period_end';
export const PERIOD_END_EXCHANGE_RATE_COLLECTION_KEY =
  'period_end_exchange_rate';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get month name from number
 */
export function getMonthName(
  month: number,
  locale: 'en' | 'id' = 'en',
): string {
  const monthsEn = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const monthsId = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  return locale === 'id' ? monthsId[month - 1] : monthsEn[month - 1];
}

/**
 * Generate Period End transaction number
 */
export function generatePeriodEndNumber(year: number, month: number): string {
  const monthStr = month.toString().padStart(2, '0');
  return `PE.${year}.${monthStr}`;
}

/**
 * Get last day of month as lock date
 */
export function getLastDayOfMonth(year: number, month: number): string {
  const lastDay = new Date(year, month, 0).getDate();
  const monthStr = month.toString().padStart(2, '0');
  return `${year}-${monthStr}-${lastDay}`;
}

/**
 * Format period for display
 */
export function formatPeriodDisplay(
  month: number,
  year: number,
  locale: 'en' | 'id' = 'en',
): string {
  return `${getMonthName(month, locale)} ${year}`;
}

/**
 * Get status badge config
 */
export function getPeriodEndStatusConfig(status: PeriodEndStatus): {
  bg: string;
  text: string;
  icon: typeof CheckCircle | typeof Clock | typeof XCircle;
  label: string;
  labelId: string;
} {
  const configs: Record<
    PeriodEndStatus,
    {
      bg: string;
      text: string;
      icon: typeof CheckCircle | typeof Clock | typeof XCircle;
      label: string;
      labelId: string;
    }
  > = {
    CLOSED: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-700 dark:text-green-300',
      icon: CheckCircle,
      label: 'Closed',
      labelId: 'Tertutup',
    },
    OPEN: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      text: 'text-yellow-700 dark:text-yellow-300',
      icon: Clock,
      label: 'Open',
      labelId: 'Terbuka',
    },
  };
  return configs[status] || configs.OPEN;
}

/**
 * Check if period can be closed (sequential check)
 */
export function canClosePeriod(
  targetMonth: number,
  targetYear: number,
  closedPeriods: { month: number; year: number }[],
): { canClose: boolean; message?: string } {
  // First period ever - can always close
  if (closedPeriods.length === 0) {
    return { canClose: true };
  }

  // Sort periods chronologically
  const sorted = [...closedPeriods].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.month - b.month;
  });

  // Get the last closed period
  const lastClosed = sorted[sorted.length - 1];
  const lastClosedDate = new Date(lastClosed.year, lastClosed.month - 1);
  const targetDate = new Date(targetYear, targetMonth - 1);

  // Calculate expected next period
  const expectedNextMonth = lastClosed.month === 12 ? 1 : lastClosed.month + 1;
  const expectedNextYear =
    lastClosed.month === 12 ? lastClosed.year + 1 : lastClosed.year;

  // Check if target is the expected next period
  if (targetMonth === expectedNextMonth && targetYear === expectedNextYear) {
    return { canClose: true };
  }

  // Check if target already closed
  const isAlreadyClosed = closedPeriods.some(
    p => p.month === targetMonth && p.year === targetYear,
  );
  if (isAlreadyClosed) {
    return { canClose: false, message: 'period_already_closed' };
  }

  // Check if target is in the past (skip not allowed)
  if (targetDate > lastClosedDate) {
    return { canClose: false, message: 'previous_period_not_closed' };
  }

  return { canClose: false, message: 'invalid_period_sequence' };
}

/**
 * Enrich period end with exchange rates
 */
export function enrichPeriodEndWithRates(
  periodEnd: PeriodEnd,
  allRates: PeriodEndExchangeRate[],
): PeriodEnd {
  const rates = allRates.filter(r => r.period_end_id === periodEnd.id);
  return {
    ...periodEnd,
    exchange_rates: rates,
  };
}

// ============================================================================
// SEED DATA - PERIOD ENDS
// ============================================================================

export const PERIOD_END_SEED_DATA: PeriodEnd[] = [
  // December 2025 - First closed period
  {
    id: 1,
    transaction_number: 'PE.2025.12',
    period_month: 12,
    period_year: 2025,
    status: 'CLOSED',
    depreciation_journal_id: 4, // Links to existing journal in journals.ts
    unrealized_journal_id: null, // No unrealized for this period (no forex)
    depreciation_journal_number: 'JV.2025.12.00015',
    unrealized_journal_number: undefined,
    lock_date: '2025-12-31',
    is_deleted: false,
    created_by: 1,
    created_at: '2025-12-31T23:00:00Z',
    updated_at: '2025-12-31T23:00:00Z',
    depreciation_total: 5409366458.33,
    unrealized_total: 0,
  },
  // January 2026 - Second closed period
  {
    id: 2,
    transaction_number: 'PE.2026.01',
    period_month: 1,
    period_year: 2026,
    status: 'CLOSED',
    depreciation_journal_id: 1, // Links to existing journal in journals.ts
    unrealized_journal_id: 100, // New journal for unrealized
    depreciation_journal_number: 'JV.2026.01.00001',
    unrealized_journal_number: 'PEU.2026.01.0001',
    lock_date: '2026-01-31',
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-31T20:00:00Z',
    updated_at: '2026-01-31T20:00:00Z',
    depreciation_total: 185485416.66,
    unrealized_total: 2500000,
  },
];

// ============================================================================
// SEED DATA - EXCHANGE RATES
// ============================================================================

export const PERIOD_END_EXCHANGE_RATE_SEED_DATA: PeriodEndExchangeRate[] = [
  // December 2025 rates
  {
    id: 1,
    period_end_id: 1,
    currency_id: 51,
    currency_code: 'USD',
    currency_name: 'US Dollar',
    rate: 15800,
  },
  {
    id: 2,
    period_end_id: 1,
    currency_id: 52,
    currency_code: 'SGD',
    currency_name: 'Singapore Dollar',
    rate: 11700,
  },
  // January 2026 rates
  {
    id: 3,
    period_end_id: 2,
    currency_id: 51,
    currency_code: 'USD',
    currency_name: 'US Dollar',
    rate: 15400,
  },
  {
    id: 4,
    period_end_id: 2,
    currency_id: 52,
    currency_code: 'SGD',
    currency_name: 'Singapore Dollar',
    rate: 11500,
  },
  {
    id: 5,
    period_end_id: 2,
    currency_id: 53,
    currency_code: 'EUR',
    currency_name: 'Euro',
    rate: 16800,
  },
];

// ============================================================================
// MOCK DEPRECIATION DATA (for journal generation)
// ============================================================================

export interface DepreciationAsset {
  id: number;
  name: string;
  expense_account_id: number;
  expense_account_code: string;
  expense_account_name: string;
  accumulation_account_id: number;
  accumulation_account_code: string;
  accumulation_account_name: string;
  monthly_depreciation: number;
}

export const DEPRECIATION_ASSETS_SEED_DATA: DepreciationAsset[] = [
  {
    id: 1,
    name: 'Peralatan Kantor',
    expense_account_id: 612,
    expense_account_code: '6-1200103',
    expense_account_name: 'Beban Penyusutan Peralatan & Perlengkapan Kantor',
    accumulation_account_id: 122,
    accumulation_account_code: '1-2220003',
    accumulation_account_name: 'Akm. Peny. Peralatan & Perlengkapan',
    monthly_depreciation: 5818750,
  },
  {
    id: 2,
    name: 'Kendaraan',
    expense_account_id: 611,
    expense_account_code: '6-1200102',
    expense_account_name: 'Beban Penyusutan Kendaraan',
    accumulation_account_id: 121,
    accumulation_account_code: '1-2220002',
    accumulation_account_name: 'Akm. Peny. Kendaraan',
    monthly_depreciation: 179666666.66,
  },
];

// ============================================================================
// MOCK FOREX ACCOUNTS (for revaluation)
// ============================================================================

export interface ForexAccount {
  id: number;
  account_id: number;
  account_code: string;
  account_name: string;
  currency_id: number;
  currency_code: string;
  balance_foreign: number; // Balance in foreign currency
  balance_book: number; // Balance in IDR (book value)
}

export const FOREX_ACCOUNTS_SEED_DATA: ForexAccount[] = [
  {
    id: 1,
    account_id: 113,
    account_code: '1-1100002',
    account_name: 'Bank USD',
    currency_id: 51,
    currency_code: 'USD',
    balance_foreign: 10000, // $10,000
    balance_book: 153000000, // Rp 153,000,000 at old rate
  },
  {
    id: 2,
    account_id: 114,
    account_code: '1-1100003',
    account_name: 'Bank SGD',
    currency_id: 52,
    currency_code: 'SGD',
    balance_foreign: 5000, // S$5,000
    balance_book: 57000000, // Rp 57,000,000 at old rate
  },
];

/**
 * Calculate unrealized gain/loss for period end
 */
export function calculateUnrealizedGainLoss(
  forexAccounts: ForexAccount[],
  exchangeRates: { currency_id: number; rate: number }[],
): { account: ForexAccount; newValue: number; difference: number }[] {
  return forexAccounts.map(account => {
    const rate = exchangeRates.find(r => r.currency_id === account.currency_id);
    if (!rate) {
      return { account, newValue: account.balance_book, difference: 0 };
    }
    const newValue = account.balance_foreign * rate.rate;
    const difference = newValue - account.balance_book;
    return { account, newValue, difference };
  });
}

export default {
  PERIOD_END_SEED_DATA,
  PERIOD_END_EXCHANGE_RATE_SEED_DATA,
  DEPRECIATION_ASSETS_SEED_DATA,
  FOREX_ACCOUNTS_SEED_DATA,
};
