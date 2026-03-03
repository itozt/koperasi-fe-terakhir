/**
 * Fiscal Year Entity
 * Represents accounting fiscal years
 */

export interface FiscalYear {
  id: number;
  name: string;
  start_date: string | Date;
  end_date: string | Date;
  status: string; // "Open" | "Closed"
  is_current: boolean;
  is_deleted?: boolean;
  deleted_at?: string | Date;
  created_at?: string | Date;
  updated_at?: string | Date;
}

export interface FiscalYearMini {
  id: number;
  name: string;
  start_date: string | Date;
  end_date: string | Date;
  status: string;
  is_current: boolean;
}

export interface CreateFiscalYearPayload {
  name: string;
  start_date: string | Date;
  end_date: string | Date;
}

export interface UpdateFiscalYearPayload {
  id: number;
  name?: string;
  start_date?: string | Date;
  end_date?: string | Date;
  is_current?: boolean;
}

export interface CloseFiscalYearPayload {
  id: number;
}

export const fiscalYearInitialState: Omit<
  FiscalYear,
  'id' | 'status' | 'is_current'
> = {
  name: '',
  start_date: new Date(new Date().getFullYear(), 0, 1), // January 1st
  end_date: new Date(new Date().getFullYear(), 11, 31), // December 31st
};

/**
 * Checks if a date falls within a fiscal year
 */
export function isDateInFiscalYear(
  date: Date | string,
  fiscalYear: FiscalYear | FiscalYearMini,
): boolean {
  const checkDate = typeof date === 'string' ? new Date(date) : date;
  const startDate =
    typeof fiscalYear.start_date === 'string'
      ? new Date(fiscalYear.start_date)
      : fiscalYear.start_date;
  const endDate =
    typeof fiscalYear.end_date === 'string'
      ? new Date(fiscalYear.end_date)
      : fiscalYear.end_date;

  return checkDate >= startDate && checkDate <= endDate;
}
