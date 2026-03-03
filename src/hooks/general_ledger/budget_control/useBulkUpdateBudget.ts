import { useMutation, useQueryClient } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TARGET_DETAIL_COLLECTION_KEY,
  type BudgetTargetDetail,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// TYPES
// ============================================================================

interface BulkUpdateBudgetPayload {
  items: Array<{
    id: number; // Detail ID
    amount_period: number;
  }>;
}

interface BulkUpdateBudgetResponse {
  status: boolean;
  message: string;
  data: {
    success_count: number;
    failed_count: number;
  };
}

// ============================================================================
// HOOK
// ============================================================================

export const useBulkUpdateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation<BulkUpdateBudgetResponse, Error, BulkUpdateBudgetPayload>({
    mutationFn: async (
      payload: BulkUpdateBudgetPayload,
    ): Promise<BulkUpdateBudgetResponse> => {
      const details = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );

      let successCount = 0;
      let failedCount = 0;

      payload.items.forEach(item => {
        try {
          const existingDetail = details.find(d => d.id === item.id);
          if (!existingDetail) {
            failedCount++;
            return;
          }

          const updatedDetail: BudgetTargetDetail = {
            ...existingDetail,
            amount_period: item.amount_period,
            adjusted_amount: item.amount_period, // Will recalculate with transfers later
          };

          mockDataStore.update(
            BUDGET_TARGET_DETAIL_COLLECTION_KEY,
            item.id,
            updatedDetail,
          );
          successCount++;
        } catch {
          failedCount++;
        }
      });

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 600));

      return {
        status: true,
        message: `Bulk update completed: ${successCount} success, ${failedCount} failed`,
        data: {
          success_count: successCount,
          failed_count: failedCount,
        },
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
