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
  COA_SEED_DATA,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type { Coa } from '@/helpers/utils/general_ledger/coa';

const COA_COLLECTION_KEY = 'coas';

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
  mockDataStore.seedCollection<Coa>(COA_COLLECTION_KEY, COA_SEED_DATA);
}

// ============================================================================
// TYPES
// ============================================================================

export interface BudgetTargetDetailEnriched extends BudgetTargetDetail {
  transfer_in: number;
  transfer_out: number;
  remaining_budget: number;
  variance_percent: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
}

export interface BudgetTargetWithEnrichedDetails extends BudgetTarget {
  detail_list: BudgetTargetDetailEnriched[];
  total_budget: number;
  total_used: number;
  total_remaining: number;
}

export interface GetBudgetTargetByIdResponse {
  status: boolean;
  message: string;
  data: BudgetTargetWithEnrichedDetails | null;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function enrichDetailWithCalculations(
  detail: BudgetTargetDetail,
  budgetYear: number,
  budgetMonth: number,
  allTransfers: BudgetTransfer[],
): BudgetTargetDetailEnriched {
  const transferIn = calculateTransferIn(
    detail.account_id,
    budgetYear,
    budgetMonth,
    allTransfers,
  );
  const transferOut = calculateTransferOut(
    detail.account_id,
    budgetYear,
    budgetMonth,
    allTransfers,
  );

  const adjustedAmount = detail.amount_period + transferIn - transferOut;
  const remainingBudget = adjustedAmount - detail.used_amount;
  const variancePercent =
    adjustedAmount > 0 ? (detail.used_amount / adjustedAmount) * 100 : 0;

  let status: 'SAFE' | 'WARNING' | 'EXCEEDED' = 'SAFE';
  if (variancePercent > 100) status = 'EXCEEDED';
  else if (variancePercent >= 80) status = 'WARNING';

  return {
    ...detail,
    adjusted_amount: adjustedAmount,
    transfer_in: transferIn,
    transfer_out: transferOut,
    remaining_budget: remainingBudget,
    variance_percent: variancePercent,
    status,
  };
}

// ============================================================================
// HOOK
// ============================================================================

export const useGetBudgetTargetById = (
  id: number | null | undefined,
  enabled = true,
) => {
  return useQuery<GetBudgetTargetByIdResponse>({
    queryKey: budgetControlKeys.detail(id || 0),
    queryFn: async (): Promise<GetBudgetTargetByIdResponse> => {
      ensureSeeded();

      if (!id) {
        return {
          status: false,
          message: 'ID is required',
          data: null,
        };
      }

      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      const allDetails = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );
      const allTransfers = mockDataStore.getCollection<BudgetTransfer>(
        BUDGET_TRANSFER_COLLECTION_KEY,
      );
      const allCoas = mockDataStore.getCollection<Coa>(COA_COLLECTION_KEY);

      const target = targets.find(t => t.id === id);

      if (!target) {
        return {
          status: false,
          message: 'Budget target not found',
          data: null,
        };
      }

      // Get details for this budget target
      const details = allDetails.filter(d => d.budget_target_id === target.id);

      // Enrich details with COA information and calculations
      const enrichedDetails: BudgetTargetDetailEnriched[] = details.map(
        detail => {
          const coa = allCoas.find(c => c.id === detail.account_id);

          const enrichedDetail = enrichDetailWithCalculations(
            detail,
            target.budget_year,
            target.budget_month,
            allTransfers,
          );

          return {
            ...enrichedDetail,
            account_number: coa?.account_no,
            account_name: coa?.name,
            account_type: coa?.account_type_id,
          };
        },
      );

      // Calculate totals
      const totalBudget = enrichedDetails.reduce(
        (sum, d) => sum + d.amount_period,
        0,
      );
      const totalUsed = enrichedDetails.reduce(
        (sum, d) => sum + d.used_amount,
        0,
      );
      const totalRemaining = enrichedDetails.reduce(
        (sum, d) => sum + d.remaining_budget,
        0,
      );

      const enrichedTarget: BudgetTargetWithEnrichedDetails = {
        ...target,
        detail_list: enrichedDetails,
        total_budget: totalBudget,
        total_used: totalUsed,
        total_remaining: totalRemaining,
      };

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      return {
        status: true,
        message: 'Budget target retrieved successfully',
        data: enrichedTarget,
      };
    },
    enabled: enabled && !!id,
  });
};
