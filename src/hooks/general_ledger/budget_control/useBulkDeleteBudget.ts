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

interface BulkDeleteBudgetPayload {
  ids: number[];
  mode?: 'soft' | 'hard';
}

interface BulkDeleteBudgetResponse {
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

export const useBulkDeleteBudget = () => {
  const queryClient = useQueryClient();

  return useMutation<BulkDeleteBudgetResponse, Error, BulkDeleteBudgetPayload>({
    mutationFn: async (
      payload: BulkDeleteBudgetPayload,
    ): Promise<BulkDeleteBudgetResponse> => {
      const mode = payload.mode || 'soft';
      let successCount = 0;
      let failedCount = 0;

      payload.ids.forEach(id => {
        try {
          if (mode === 'hard') {
            mockDataStore.hardDelete(BUDGET_TARGET_COLLECTION_KEY, id);
          } else {
            const targets = mockDataStore.getCollection<BudgetTarget>(
              BUDGET_TARGET_COLLECTION_KEY,
            );
            const target = targets.find(t => t.id === id);

            if (target) {
              const updatedTarget: BudgetTarget = {
                ...target,
                is_deleted: true,
                updated_at: new Date().toISOString(),
              };
              mockDataStore.update(
                BUDGET_TARGET_COLLECTION_KEY,
                id,
                updatedTarget,
              );
            }
          }
          successCount++;
        } catch {
          failedCount++;
        }
      });

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      return {
        status: true,
        message: `Bulk delete completed: ${successCount} success, ${failedCount} failed`,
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
