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

interface DeleteBudgetTargetPayload {
  id: number;
  mode?: 'soft' | 'hard';
}

interface DeleteBudgetTargetResponse {
  status: boolean;
  message: string;
}

// ============================================================================
// HOOK
// ============================================================================

export const useDeleteBudgetTarget = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteBudgetTargetResponse,
    Error,
    DeleteBudgetTargetPayload
  >({
    mutationFn: async (
      payload: DeleteBudgetTargetPayload,
    ): Promise<DeleteBudgetTargetResponse> => {
      const mode = payload.mode || 'soft';

      if (mode === 'hard') {
        // Hard delete: remove from collection
        mockDataStore.hardDelete(BUDGET_TARGET_COLLECTION_KEY, payload.id);
      } else {
        // Soft delete: set is_deleted = true
        const targets = mockDataStore.getCollection<BudgetTarget>(
          BUDGET_TARGET_COLLECTION_KEY,
        );
        const target = targets.find(t => t.id === payload.id);

        if (!target) {
          throw new Error(`Budget dengan ID ${payload.id} tidak ditemukan`);
        }

        const updatedTarget: BudgetTarget = {
          ...target,
          is_deleted: true,
          updated_at: new Date().toISOString(),
        };

        mockDataStore.update(
          BUDGET_TARGET_COLLECTION_KEY,
          payload.id,
          updatedTarget,
        );
      }

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      return {
        status: true,
        message: `Budget ${mode === 'hard' ? 'permanently deleted' : 'moved to trash'} successfully`,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
