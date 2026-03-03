export interface InputTrialBalanceProperty {
  start_date: Date | null;
  end_date: Date | null;
}

export const inputTrialBalanceInitialState: InputTrialBalanceProperty = {
  start_date: null,
  end_date: null,
};

export interface TrialBalanceItem {
  coa_number: string;
  coa_name: string;
  debit_opening: number;
  credit_opening: number;
  debit_movement: number;
  credit_movement: number;
  debit_closing: number;
  credit_closing: number;
}

export interface TrialBalanceTotals {
  total_debit_opening: number;
  total_credit_opening: number;
  total_debit_movement: number;
  total_credit_movement: number;
  total_debit_closing: number;
  total_credit_closing: number;
}

export interface TrialBalanceReport {
  items: TrialBalanceItem[];
  totals: TrialBalanceTotals;
  period_start: string;
  period_end: string;
}
