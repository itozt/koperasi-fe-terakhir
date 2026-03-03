import { useMutation, useQueryClient } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TRANSFER_COLLECTION_KEY,
  type BudgetTransfer,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// TYPES
// ============================================================================

interface DeleteBudgetTransferPayload {
  id: number;
  mode?: 'soft' | 'hard';
}

interface DeleteBudgetTransferResponse {
  status: boolean;
  message: string;
}

// ============================================================================
// HOOK
// ============================================================================

export const useDeleteBudgetTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteBudgetTransferResponse,
    Error,
    DeleteBudgetTransferPayload
  >({
    mutationFn: async (
      payload: DeleteBudgetTransferPayload,
    ): Promise<DeleteBudgetTransferResponse> => {
      const mode = payload.mode || 'soft';

      if (mode === 'hard') {
        mockDataStore.hardDelete(BUDGET_TRANSFER_COLLECTION_KEY, payload.id);
      } else {
        const transfers = mockDataStore.getCollection<BudgetTransfer>(
          BUDGET_TRANSFER_COLLECTION_KEY,
        );
        const transfer = transfers.find(t => t.id === payload.id);

        if (!transfer) {
          throw new Error(`Transfer dengan ID ${payload.id} tidak ditemukan`);
        }

        const updatedTransfer: BudgetTransfer = {
          ...transfer,
          is_deleted: true,
        };

        mockDataStore.update(
          BUDGET_TRANSFER_COLLECTION_KEY,
          payload.id,
          updatedTransfer,
        );
      }

      // Note: In real app, should also revert adjusted_amount changes
      // For simplicity in mock, we'll skip that

      await new Promise(resolve => setTimeout(resolve, 300));

      return {
        status: true,
        message: `Transfer ${mode === 'hard' ? 'permanently deleted' : 'moved to trash'}`,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
      queryClient.invalidateQueries({
        queryKey: budgetControlKeys.transfers(),
      });
    },
  });
};
