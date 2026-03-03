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

interface RestoreBudgetTargetResponse {
  status: boolean;
  message: string;
}

// ============================================================================
// HOOK
// ============================================================================

export const useRestoreBudgetTarget = () => {
  const queryClient = useQueryClient();

  return useMutation<RestoreBudgetTargetResponse, Error, number>({
    mutationFn: async (id: number): Promise<RestoreBudgetTargetResponse> => {
      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      const target = targets.find(t => t.id === id);

      if (!target) {
        throw new Error(`Budget dengan ID ${id} tidak ditemukan`);
      }

      const restoredTarget: BudgetTarget = {
        ...target,
        is_deleted: false,
        updated_at: new Date().toISOString(),
      };

      mockDataStore.update(BUDGET_TARGET_COLLECTION_KEY, id, restoredTarget);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      return {
        status: true,
        message: 'Budget restored successfully',
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
