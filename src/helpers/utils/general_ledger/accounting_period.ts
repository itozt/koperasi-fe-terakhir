/**
 * Accounting Period Entity
 * Represents monthly/periodic accounting periods within a fiscal year
 */

export interface AccountingPeriod {
  id: number;
  fiscal_year_id?: number;
  fiscal_year_name?: string; // Included in response for convenience
  name: string;
  start_date: string | Date;
  end_date: string | Date;
  description?: string | null;
  status: string; // "Open", "Closed", "Archived"
  is_deleted?: boolean;
  created_at?: string | Date;
  updated_at?: string | Date;
}

export interface AccountingPeriodMini {
  id: number;
  name: string;
  start_date: string | Date;
  end_date: string | Date;
  status: string;
  is_deleted?: boolean;
}

export interface CreateAccountingPeriodPayload {
  fiscal_year_id?: number;
  name: string;
  start_date: string;
  end_date: string;
  description?: string | null;
}

export interface UpdateAccountingPeriodPayload {
  id: number;
  name?: string;
  start_date?: string;
  end_date?: string;
  description?: string | null;
}

export interface CloseAccountingPeriodPayload {
  id: number;
  calculate_closing_balances?: boolean;
}

export interface ReopenAccountingPeriodPayload {
  id: number;
  reason?: string;
}

export const accountingPeriodInitialState: Omit<
  AccountingPeriod,
  'id' | 'status'
> = {
  fiscal_year_id: undefined,
  name: '',
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date().toISOString().split('T')[0],
  description: null,
};

/**
 * Period Status enum
 */
export const PERIOD_STATUS = {
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
} as const;

export type PeriodStatus = (typeof PERIOD_STATUS)[keyof typeof PERIOD_STATUS];

/**
 * Checks if a date falls within an accounting period
 */
export function isDateInPeriod(
  date: Date | string,
  period: AccountingPeriod | AccountingPeriodMini,
): boolean {
  const checkDate = typeof date === 'string' ? new Date(date) : date;
  const startDate =
    typeof period.start_date === 'string'
      ? new Date(period.start_date)
      : period.start_date;
  const endDate =
    typeof period.end_date === 'string'
      ? new Date(period.end_date)
      : period.end_date;

  return checkDate >= startDate && checkDate <= endDate;
}
