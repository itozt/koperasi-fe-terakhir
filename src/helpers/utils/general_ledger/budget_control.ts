/**
 * Budget Control Entity
 * Represents budget definitions and controls for accounts per period
 * Per PERIOD_API.md: Budgets are per-period, not per-fiscal-year
 */

export interface BudgetControl {
  id: number;
  accounting_period_id: number;
  accounting_period_name: string;
  coa_id: number;
  coa_number: string;
  coa_name: string;
  amount: string;
  threshold_percent?: number | null;
  threshold_amount: string;
  description?: string | null;
  actual_amount: string;
  remaining_budget: string;
  usage_percent: string;
  is_over_threshold: boolean;
  is_exceeded: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetControlMini {
  id: number;
  coa_number: string;
  coa_name: string;
  amount: string;
  actual_amount: string;
  remaining_budget: string;
  usage_percent: string;
  is_exceeded: boolean;
}

export interface CreateBudgetControlPayload {
  accounting_period_id: number;
  coa_id: number;
  amount: string;
  threshold_percent?: number;
  description?: string;
}

export interface UpdateBudgetControlPayload {
  amount?: string;
  threshold_percent?: number;
  description?: string;
}

export interface BulkCreateBudgetPayload {
  accounting_period_id: number;
  items: Array<{
    coa_id: number;
    amount: string;
    threshold_percent?: number;
    description?: string;
  }>;
}

export interface BulkUpdateBudgetPayload {
  items: Array<{
    id: number;
    data: UpdateBudgetControlPayload;
  }>;
}

export interface CheckBudgetPayload {
  accounting_period_id: number;
  coa_id: number;
  amount: string;
}

export interface BudgetCheckResult {
  budget_amount: string;
  actual_amount: string;
  proposed_amount: string;
  total_after: string;
  remaining_budget: string;
  usage_percent: string;
  is_over_threshold: boolean;
  is_exceeded: boolean;
  alert_type?: 'warning' | 'error';
  message?: string;
}

export interface CheckBudgetResponse {
  status: boolean;
  message: string;
  data: BudgetCheckResult;
}

export const budgetControlInitialState: Omit<
  BudgetControl,
  | 'id'
  | 'actual_amount'
  | 'remaining_budget'
  | 'usage_percent'
  | 'is_over_threshold'
  | 'is_exceeded'
> = {
  accounting_period_id: 0,
  accounting_period_name: '',
  coa_id: 0,
  coa_number: '',
  coa_name: '',
  amount: '0',
  threshold_amount: '0',
  description: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

/**
 * Budget Status
 */
export const BUDGET_STATUS = {
  UNDER_BUDGET: 'UNDER_BUDGET',
  ON_BUDGET: 'ON_BUDGET',
  OVER_BUDGET: 'OVER_BUDGET',
  EXCEEDED: 'EXCEEDED',
} as const;

export type BudgetStatus = (typeof BUDGET_STATUS)[keyof typeof BUDGET_STATUS];

/**
 * Get budget status from API response
 */
export function getBudgetStatus(budget: BudgetControl): BudgetStatus {
  if (budget.is_exceeded) {
    return BUDGET_STATUS.EXCEEDED;
  }
  if (budget.is_over_threshold) {
    return BUDGET_STATUS.OVER_BUDGET;
  }

  const usagePercent = parseFloat(budget.usage_percent);
  if (usagePercent < 50) {
    return BUDGET_STATUS.UNDER_BUDGET;
  }

  return BUDGET_STATUS.ON_BUDGET;
}

/**
 * Format budget amount for display
 */
export function formatBudgetAmount(amount: string | number): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return numAmount.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * API Response Types
 */
export interface BudgetControlResponse {
  status: boolean;
  message: string;
  data: BudgetControl;
}

export interface BulkBudgetResponse {
  status: boolean;
  message: string;
  data: {
    success_count: number;
    failed_count: number;
    items: Array<{
      success: boolean;
      message: string;
      data?: BudgetControl;
    }>;
  };
}
