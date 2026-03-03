import { useQuery } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TARGET_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_SEED_DATA,
  BUDGET_TARGET_SEED_DATA,
  BUDGET_TRANSFER_COLLECTION_KEY,
  BUDGET_TRANSFER_SEED_DATA,
  type BudgetTarget,
  type BudgetTargetDetail,
  type BudgetTransfer,
  calculateTransferIn,
  calculateTransferOut,
  calculateVariancePercent,
  getBudgetStatus,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// SEED DATA INITIALIZATION
// ============================================================================

function ensureSeeded(): void {
  mockDataStore.seedCollection<BudgetTarget>(
    BUDGET_TARGET_COLLECTION_KEY,
    BUDGET_TARGET_SEED_DATA,
  );
  mockDataStore.seedCollection<BudgetTargetDetail>(
    BUDGET_TARGET_DETAIL_COLLECTION_KEY,
    BUDGET_TARGET_DETAIL_SEED_DATA,
  );
  mockDataStore.seedCollection<BudgetTransfer>(
    BUDGET_TRANSFER_COLLECTION_KEY,
    BUDGET_TRANSFER_SEED_DATA,
  );
}

// ============================================================================
// TYPES
// ============================================================================

export interface BudgetMonitoringItem {
  account_id: number;
  account_number?: string;
  account_name?: string;
  budget_year: number;
  budget_month: number;

  // Amounts
  amount_period: number; // Budget awal
  transfer_in: number; // Transfer masuk
  transfer_out: number; // Transfer keluar
  adjusted_amount: number; // Budget setelah transfer
  used_amount: number; // Realisasi
  remaining_budget: number; // Sisa
  variance_percent: number; // Usage %

  // Status
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
}

interface GetBudgetMonitoringParams {
  budget_year: number;
  budget_month?: number;
}

export interface GetBudgetMonitoringResponse {
  status: boolean;
  message: string;
  data: BudgetMonitoringItem[];
  summary: {
    total_budget: number;
    total_used: number;
    total_remaining: number;
    average_usage_percent: number;
  };
}

// ============================================================================
// HOOK
// ============================================================================

export const useGetBudgetMonitoring = (
  params: GetBudgetMonitoringParams,
  enabled = true,
) => {
  return useQuery<GetBudgetMonitoringResponse>({
    queryKey: budgetControlKeys.monitoring(params),
    queryFn: async (): Promise<GetBudgetMonitoringResponse> => {
      ensureSeeded();

      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      const details = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );
      const transfers = mockDataStore.getCollection<BudgetTransfer>(
        BUDGET_TRANSFER_COLLECTION_KEY,
      );

      // Filter targets by year and optionally month
      const filteredTargets = targets.filter(t => {
        if (t.budget_year !== params.budget_year) return false;
        if (params.budget_month && t.budget_month !== params.budget_month)
          return false;
        if (t.is_deleted) return false;
        return true;
      });

      // Build monitoring items
      const monitoringItems: BudgetMonitoringItem[] = [];

      filteredTargets.forEach(target => {
        const targetDetails = details.filter(
          d => d.budget_target_id === target.id,
        );

        targetDetails.forEach(detail => {
          const transferIn = calculateTransferIn(
            detail.account_id,
            target.budget_year,
            target.budget_month,
            transfers,
          );

          const transferOut = calculateTransferOut(
            detail.account_id,
            target.budget_year,
            target.budget_month,
            transfers,
          );

          const adjustedAmount =
            detail.amount_period + transferIn - transferOut;
          const remaining = adjustedAmount - detail.used_amount;
          const variancePercent = calculateVariancePercent(
            detail.used_amount,
            adjustedAmount,
          );
          const status = getBudgetStatus(detail.used_amount, adjustedAmount);

          monitoringItems.push({
            account_id: detail.account_id,
            account_number: detail.account_number,
            account_name: detail.account_name,
            budget_year: target.budget_year,
            budget_month: target.budget_month,
            amount_period: detail.amount_period,
            transfer_in: transferIn,
            transfer_out: transferOut,
            adjusted_amount: adjustedAmount,
            used_amount: detail.used_amount,
            remaining_budget: remaining,
            variance_percent: variancePercent,
            status,
          });
        });
      });

      // Calculate summary
      const totalBudget = monitoringItems.reduce(
        (sum, item) => sum + item.adjusted_amount,
        0,
      );
      const totalUsed = monitoringItems.reduce(
        (sum, item) => sum + item.used_amount,
        0,
      );
      const totalRemaining = totalBudget - totalUsed;
      const averageUsagePercent =
        totalBudget > 0 ? (totalUsed / totalBudget) * 100 : 0;

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 150));

      return {
        status: true,
        message: 'Success',
        data: monitoringItems,
        summary: {
          total_budget: totalBudget,
          total_used: totalUsed,
          total_remaining: totalRemaining,
          average_usage_percent: averageUsagePercent,
        },
      };
    },
    enabled,
  });
};
