/**
 * Mock Data - Budget Control Seed Data
 * Based on Accurate.id budget structure
 * Implements BudgetTarget (Header), BudgetTargetDetail (Lines), and BudgetTransfer tables
 */

// ============================================================================
// TYPES & ENUMS
// ============================================================================

/**
 * Scope Type - Fixed to GENERAL (no department/branch per user requirement)
 */
export type BudgetScopeType = 'GENERAL';

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Budget Target Header - Master Anggaran per Period
 */
export interface BudgetTarget {
  id: number;
  budget_year: number; // e.g., 2026
  budget_month: number; // 1-12
  scope_type: BudgetScopeType; // Always 'GENERAL'

  // Meta
  analyst_name: string | null;
  notes: string | null;

  // Soft Delete
  is_deleted: boolean;
  created_at: string;
  updated_at: string;

  // Computed/Joined
  detail_list?: BudgetTargetDetail[];
}

/**
 * Budget Target Detail - Rincian Anggaran per Account
 */
export interface BudgetTargetDetail {
  id: number;
  budget_target_id: number; // FK to BudgetTarget
  account_id: number; // FK to COA

  // Budget amounts
  amount_period: number; // Budget awal/initial
  used_amount: number; // Realisasi (from transactions)
  adjusted_amount: number; // After transfers

  // Display fields (joined from COA)
  account_number?: string;
  account_name?: string;
  account_type?: string;
}

/**
 * Budget Transfer - Transfer Anggaran antar Pos
 */
export interface BudgetTransfer {
  id: number;
  transaction_number: string; // e.g., "BTF.2026.01.00001"
  trans_date: string; // ISO date
  transfer_year: number;

  // Source
  from_month: number; // 1-12
  from_account_id: number; // FK to COA

  // Destination
  to_month: number; // 1-12 (can be different month)
  to_account_id: number; // FK to COA

  // Amount
  transfer_amount: number;
  description: string | null;

  // Soft Delete
  is_deleted: boolean;
  created_at: string;

  // Display fields (joined from COA)
  from_account_number?: string;
  from_account_name?: string;
  to_account_number?: string;
  to_account_name?: string;
}

// ============================================================================
// COLLECTION KEYS
// ============================================================================

export const BUDGET_TARGET_COLLECTION_KEY = 'budget_targets';
export const BUDGET_TARGET_DETAIL_COLLECTION_KEY = 'budget_target_details';
export const BUDGET_TRANSFER_COLLECTION_KEY = 'budget_transfers';

// ============================================================================
// SEED DATA
// ============================================================================

/**
 * Budget Target Seed Data (Headers)
 * 3 periods: Jan 2026, Feb 2026, Mar 2026
 */
export const BUDGET_TARGET_SEED_DATA: BudgetTarget[] = [
  {
    id: 100150,
    budget_year: 2026,
    budget_month: 1, // Januari
    scope_type: 'GENERAL',
    analyst_name: 'Financial Planning Team',
    notes: 'Q1 2026 - Periode Januari',
    is_deleted: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 100151,
    budget_year: 2026,
    budget_month: 2, // Februari
    scope_type: 'GENERAL',
    analyst_name: 'Financial Planning Team',
    notes: 'Q1 2026 - Periode Februari',
    is_deleted: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 100152,
    budget_year: 2026,
    budget_month: 3, // Maret
    scope_type: 'GENERAL',
    analyst_name: 'Financial Planning Team',
    notes: 'Q1 2026 - Periode Maret',
    is_deleted: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

/**
 * Budget Target Detail Seed Data (Lines)
 * Sample budget for expense accounts
 */
export const BUDGET_TARGET_DETAIL_SEED_DATA: BudgetTargetDetail[] = [
  // Januari 2026 - Budget untuk Account 314 (Penjualan HP)
  {
    id: 1,
    budget_target_id: 100150,
    account_id: 314,
    amount_period: 1200000, // Budget awal 1.2jt
    used_amount: 0, // Belum ada realisasi
    adjusted_amount: 1200000, // Sama dengan amount_period (belum ada transfer)
  },
  // Januari 2026 - Budget untuk Account 315 (Penjualan Sparepart)
  {
    id: 2,
    budget_target_id: 100150,
    account_id: 315,
    amount_period: 1222222, // Budget awal 1.22jt
    used_amount: 0,
    adjusted_amount: 1222222,
  },

  // Februari 2026 - Budget untuk Account 314 (Penjualan HP)
  {
    id: 3,
    budget_target_id: 100151,
    account_id: 314,
    amount_period: 1500000, // Budget Feb lebih tinggi
    used_amount: 0,
    adjusted_amount: 1500000,
  },
  // Februari 2026 - Budget untuk Account 315 (Penjualan Sparepart)
  {
    id: 4,
    budget_target_id: 100151,
    account_id: 315,
    amount_period: 800000,
    used_amount: 0,
    adjusted_amount: 800000, // Akan bertambah dari transfer
  },

  // Maret 2026 - Budget untuk Account 314
  {
    id: 5,
    budget_target_id: 100152,
    account_id: 314,
    amount_period: 1800000,
    used_amount: 0,
    adjusted_amount: 1800000,
  },
  // Maret 2026 - Budget untuk Account 315
  {
    id: 6,
    budget_target_id: 100152,
    account_id: 315,
    amount_period: 1000000,
    used_amount: 0,
    adjusted_amount: 1000000,
  },
];

/**
 * Budget Transfer Seed Data
 * Sample: Transfer 600k dari HP (Jan) ke Sparepart (Feb)
 */
export const BUDGET_TRANSFER_SEED_DATA: BudgetTransfer[] = [
  {
    id: 101953,
    transaction_number: 'BTF.2026.01.00001',
    trans_date: '2026-01-18T00:00:00Z',
    transfer_year: 2026,
    from_month: 1, // Januari
    from_account_id: 314, // Penjualan HP
    to_month: 2, // Februari (cross-month transfer)
    to_account_id: 315, // Penjualan Sparepart
    transfer_amount: 600000, // 600k
    description: 'Realokasi budget Q1 - Increase Sparepart sales target',
    is_deleted: false,
    created_at: '2026-01-18T08:00:00Z',
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Enrich Budget Target with Details
 * Joins detail_list to header based on budget_target_id
 */
export function enrichBudgetWithDetails(
  target: BudgetTarget,
  allDetails: BudgetTargetDetail[],
): BudgetTarget {
  const details = allDetails.filter(d => d.budget_target_id === target.id);

  return {
    ...target,
    detail_list: details,
  };
}

/**
 * Calculate Remaining Budget for a Detail
 * Formula: adjusted_amount - used_amount
 *
 * Note: adjusted_amount is already pre-calculated in seed data.
 * In real app, this would be: amount_period + transfer_in - transfer_out
 */
export function calculateRemainingBudget(detail: BudgetTargetDetail): number {
  return detail.adjusted_amount - detail.used_amount;
}

/**
 * Calculate Transfer In for an Account in a Period
 * Sum all transfers TO this account in this period
 */
export function calculateTransferIn(
  accountId: number,
  year: number,
  month: number,
  allTransfers: BudgetTransfer[],
): number {
  return allTransfers
    .filter(
      t =>
        t.to_account_id === accountId &&
        t.transfer_year === year &&
        t.to_month === month &&
        !t.is_deleted,
    )
    .reduce((sum, t) => sum + t.transfer_amount, 0);
}

/**
 * Calculate Transfer Out for an Account in a Period
 * Sum all transfers FROM this account in this period
 */
export function calculateTransferOut(
  accountId: number,
  year: number,
  month: number,
  allTransfers: BudgetTransfer[],
): number {
  return allTransfers
    .filter(
      t =>
        t.from_account_id === accountId &&
        t.transfer_year === year &&
        t.from_month === month &&
        !t.is_deleted,
    )
    .reduce((sum, t) => sum + t.transfer_amount, 0);
}

/**
 * Calculate Adjusted Budget
 * Formula: amount_period + transfer_in - transfer_out
 */
export function calculateAdjustedBudget(
  amountPeriod: number,
  transferIn: number,
  transferOut: number,
): number {
  return amountPeriod + transferIn - transferOut;
}

/**
 * Calculate Variance Percentage
 * Formula: (used_amount / adjusted_budget) * 100
 */
export function calculateVariancePercent(
  usedAmount: number,
  adjustedBudget: number,
): number {
  if (adjustedBudget === 0) return 0;
  return (usedAmount / adjustedBudget) * 100;
}

/**
 * Get Budget Status Based on Usage
 * GREEN: < 80%, YELLOW: 80-100%, RED: > 100%
 */
export type BudgetStatusType = 'SAFE' | 'WARNING' | 'EXCEEDED';

export function getBudgetStatus(
  usedAmount: number,
  adjustedBudget: number,
): BudgetStatusType {
  const percent = calculateVariancePercent(usedAmount, adjustedBudget);

  if (percent > 100) return 'EXCEEDED';
  if (percent >= 80) return 'WARNING';
  return 'SAFE';
}

/**
 * Get Budget Status Label
 */
export function getBudgetStatusLabel(status: BudgetStatusType): string {
  const labels: Record<BudgetStatusType, string> = {
    SAFE: 'Aman',
    WARNING: 'Peringatan',
    EXCEEDED: 'Melebihi Budget',
  };
  return labels[status];
}

/**
 * Get Budget Status Color
 */
export function getBudgetStatusColor(status: BudgetStatusType): string {
  const colors: Record<BudgetStatusType, string> = {
    SAFE: 'text-green-600 dark:text-green-400',
    WARNING: 'text-yellow-600 dark:text-yellow-400',
    EXCEEDED: 'text-red-600 dark:text-red-400',
  };
  return colors[status];
}
