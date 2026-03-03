/**
 * Budget Period Helper Utilities
 * Provides month/year selectors and formatters for Budget Control
 */

// ============================================================================
// MONTH OPTIONS
// ============================================================================

export interface MonthOption {
  label: string;
  value: number;
}

/**
 * Get month options for dropdown (1-12)
 */
export function getMonthOptions(): MonthOption[] {
  return [
    { label: 'Januari', value: 1 },
    { label: 'Februari', value: 2 },
    { label: 'Maret', value: 3 },
    { label: 'April', value: 4 },
    { label: 'Mei', value: 5 },
    { label: 'Juni', value: 6 },
    { label: 'Juli', value: 7 },
    { label: 'Agustus', value: 8 },
    { label: 'September', value: 9 },
    { label: 'Oktober', value: 10 },
    { label: 'November', value: 11 },
    { label: 'Desember', value: 12 },
  ];
}

/**
 * Get month name from number
 */
export function getMonthName(month: number): string {
  const options = getMonthOptions();
  const found = options.find(opt => opt.value === month);
  return found ? found.label : `Month ${month}`;
}

// ============================================================================
// YEAR OPTIONS
// ============================================================================

export interface YearOption {
  label: string;
  value: number;
}

/**
 * Get year options for dropdown
 * @param startYear - Starting year (default: 2020)
 * @param yearsAhead - Number of years ahead to show (default: 5)
 */
export function getYearOptions(startYear = 2020, yearsAhead = 5): YearOption[] {
  const currentYear = new Date().getFullYear();
  const endYear = currentYear + yearsAhead;
  const years: YearOption[] = [];

  for (let year = startYear; year <= endYear; year++) {
    years.push({
      label: year.toString(),
      value: year,
    });
  }

  return years;
}

// ============================================================================
// PERIOD FORMATTERS
// ============================================================================

/**
 * Format period to readable string
 * @example formatPeriod(2026, 1) => "Januari 2026"
 */
export function formatPeriod(year: number, month: number): string {
  return `${getMonthName(month)} ${year}`;
}

/**
 * Format period to short string
 * @example formatPeriodShort(2026, 1) => "Jan 2026"
 */
export function formatPeriodShort(year: number, month: number): string {
  const monthName = getMonthName(month);
  const shortMonth = monthName.substring(0, 3);
  return `${shortMonth} ${year}`;
}

/**
 * Format period to ISO-style string
 * @example formatPeriodISO(2026, 1) => "2026-01"
 */
export function formatPeriodISO(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

// ============================================================================
// CURRENT PERIOD
// ============================================================================

export interface Period {
  year: number;
  month: number;
}

/**
 * Get current period (year + month)
 */
export function getCurrentPeriod(): Period {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1, // JavaScript months are 0-indexed
  };
}

/**
 * Get previous period
 */
export function getPreviousPeriod(year: number, month: number): Period {
  if (month === 1) {
    return { year: year - 1, month: 12 };
  }
  return { year, month: month - 1 };
}

/**
 * Get next period
 */
export function getNextPeriod(year: number, month: number): Period {
  if (month === 12) {
    return { year: year + 1, month: 1 };
  }
  return { year, month: month + 1 };
}

// ============================================================================
// PERIOD VALIDATION
// ============================================================================

/**
 * Check if period is valid
 */
export function isValidPeriod(year: number, month: number): boolean {
  return year > 1900 && year < 2100 && month >= 1 && month <= 12;
}

/**
 * Compare two periods
 * @returns -1 if period1 < period2, 0 if equal, 1 if period1 > period2
 */
export function comparePeriods(period1: Period, period2: Period): -1 | 0 | 1 {
  if (period1.year < period2.year) return -1;
  if (period1.year > period2.year) return 1;
  if (period1.month < period2.month) return -1;
  if (period1.month > period2.month) return 1;
  return 0;
}
