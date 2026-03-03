import { useMutation, useQueryClient } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TARGET_DETAIL_COLLECTION_KEY,
  BUDGET_TRANSFER_COLLECTION_KEY,
  type BudgetTargetDetail,
  type BudgetTransfer,
  calculateRemainingBudget,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// TYPES
// ============================================================================

interface CreateBudgetTransferPayload {
  trans_date: string;
  transfer_year: number;
  from_month: number;
  from_account_id: number;
  to_month: number;
  to_account_id: number;
  transfer_amount: number;
  description?: string | null;
}

interface CreateBudgetTransferResponse {
  status: boolean;
  message: string;
  data: BudgetTransfer;
}

// ============================================================================
// HOOK
// ============================================================================

export const useCreateBudgetTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateBudgetTransferResponse,
    Error,
    CreateBudgetTransferPayload
  >({
    mutationFn: async (
      payload: CreateBudgetTransferPayload,
    ): Promise<CreateBudgetTransferResponse> => {
      // Validate: Check if source account has sufficient budget
      const details = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );

      const sourceDetail = details.find(
        d => d.account_id === payload.from_account_id,
      );

      if (!sourceDetail) {
        throw new Error('Akun sumber tidak memiliki budget');
      }

      const remaining = calculateRemainingBudget(sourceDetail);
      if (remaining < payload.transfer_amount) {
        throw new Error(
          `Sisa budget tidak mencukupi. Tersedia: ${remaining}, diminta: ${payload.transfer_amount}`,
        );
      }

      // Validate: Cannot transfer to same account in same month
      if (
        payload.from_account_id === payload.to_account_id &&
        payload.from_month === payload.to_month
      ) {
        throw new Error(
          'Tidak dapat transfer ke akun yang sama di bulan yang sama',
        );
      }

      // Generate transaction number (simple counter for demo)
      const existingTransfers = mockDataStore.getCollection<BudgetTransfer>(
        BUDGET_TRANSFER_COLLECTION_KEY,
      );
      const yearTransfers = existingTransfers.filter(
        t => t.transfer_year === payload.transfer_year,
      );
      const nextNumber = yearTransfers.length + 1;
      const transactionNumber = `BTF.${payload.transfer_year}.${String(payload.from_month).padStart(2, '0')}.${String(nextNumber).padStart(5, '0')}`;

      // Generate new ID
      const newId =
        existingTransfers.length > 0
          ? Math.max(...existingTransfers.map(t => t.id)) + 1
          : 101953;

      const now = new Date().toISOString();
      const newTransfer: BudgetTransfer = {
        id: newId,
        transaction_number: transactionNumber,
        trans_date: payload.trans_date,
        transfer_year: payload.transfer_year,
        from_month: payload.from_month,
        from_account_id: payload.from_account_id,
        to_month: payload.to_month,
        to_account_id: payload.to_account_id,
        transfer_amount: payload.transfer_amount,
        description: payload.description || null,
        is_deleted: false,
        created_at: now,
      };

      const transferCollection = mockDataStore.getCollection<BudgetTransfer>(
        BUDGET_TRANSFER_COLLECTION_KEY,
      );
      transferCollection.push(newTransfer);
      mockDataStore.setCollection(
        BUDGET_TRANSFER_COLLECTION_KEY,
        transferCollection,
      );

      // Update adjusted_amount for affected details
      // Source detail: adjusted_amount -= transfer_amount
      const updatedSourceDetail: BudgetTargetDetail = {
        ...sourceDetail,
        adjusted_amount: sourceDetail.adjusted_amount - payload.transfer_amount,
      };
      mockDataStore.update(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
        sourceDetail.id,
        updatedSourceDetail,
      );

      // Destination detail: adjusted_amount += transfer_amount
      const destinationDetail = details.find(
        d => d.account_id === payload.to_account_id,
      );
      if (destinationDetail) {
        const updatedDestDetail: BudgetTargetDetail = {
          ...destinationDetail,
          adjusted_amount:
            destinationDetail.adjusted_amount + payload.transfer_amount,
        };
        mockDataStore.update(
          BUDGET_TARGET_DETAIL_COLLECTION_KEY,
          destinationDetail.id,
          updatedDestDetail,
        );
      }

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 600));

      return {
        status: true,
        message: 'Transfer created successfully',
        data: newTransfer,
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
