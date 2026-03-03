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

interface UpdateBudgetTransferPayload {
  id: number;
  transfer_year?: number;
  from_month?: number;
  from_account_id?: number;
  to_month?: number;
  to_account_id?: number;
  transfer_amount?: number;
  description?: string | null;
}

interface UpdateBudgetTransferResponse {
  status: boolean;
  message: string;
  data: BudgetTransfer;
}

// ============================================================================
// HOOK
// ============================================================================

export const useUpdateBudgetTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateBudgetTransferResponse,
    Error,
    UpdateBudgetTransferPayload
  >({
    mutationFn: async (
      payload: UpdateBudgetTransferPayload,
    ): Promise<UpdateBudgetTransferResponse> => {
      const transfers = mockDataStore.getCollection<BudgetTransfer>(
        BUDGET_TRANSFER_COLLECTION_KEY,
      );
      const transfer = transfers.find(t => t.id === payload.id);

      if (!transfer) {
        throw new Error(`Transfer dengan ID ${payload.id} tidak ditemukan`);
      }

      // Update transfer
      const updatedTransfer: BudgetTransfer = {
        ...transfer,
        transfer_year: payload.transfer_year ?? transfer.transfer_year,
        from_month: payload.from_month ?? transfer.from_month,
        from_account_id: payload.from_account_id ?? transfer.from_account_id,
        to_month: payload.to_month ?? transfer.to_month,
        to_account_id: payload.to_account_id ?? transfer.to_account_id,
        transfer_amount: payload.transfer_amount ?? transfer.transfer_amount,
        description:
          payload.description !== undefined
            ? payload.description
            : transfer.description,
      };

      mockDataStore.update(
        BUDGET_TRANSFER_COLLECTION_KEY,
        payload.id,
        updatedTransfer,
      );

      // Note: In real app, would need to recalculate adjusted_amount
      // For simplicity in mock, we'll skip that

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      return {
        status: true,
        message: 'Transfer updated successfully',
        data: updatedTransfer,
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
