import { useMutation, useQueryClient } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TARGET_COLLECTION_KEY,
  type BudgetTarget,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// TYPES
// ============================================================================

interface BulkRestoreBudgetResponse {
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

export const useBulkRestoreBudget = () => {
  const queryClient = useQueryClient();

  return useMutation<BulkRestoreBudgetResponse, Error, number[]>({
    mutationFn: async (ids: number[]): Promise<BulkRestoreBudgetResponse> => {
      let successCount = 0;
      let failedCount = 0;

      ids.forEach(id => {
        try {
          const targets = mockDataStore.getCollection<BudgetTarget>(
            BUDGET_TARGET_COLLECTION_KEY,
          );
          const target = targets.find(t => t.id === id);

          if (target) {
            const restoredTarget: BudgetTarget = {
              ...target,
              is_deleted: false,
              updated_at: new Date().toISOString(),
            };
            mockDataStore.update(
              BUDGET_TARGET_COLLECTION_KEY,
              id,
              restoredTarget,
            );
            successCount++;
          } else {
            failedCount++;
          }
        } catch {
          failedCount++;
        }
      });

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 400));

      return {
        status: true,
        message: `Bulk restore completed: ${successCount} success, ${failedCount} failed`,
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
