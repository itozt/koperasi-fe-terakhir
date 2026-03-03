import { useMutation, useQueryClient } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TARGET_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_COLLECTION_KEY,
  type BudgetTarget,
  type BudgetTargetDetail,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// TYPES
// ============================================================================

interface UpdateBudgetTargetPayload {
  id: number;
  analyst_name?: string | null;
  notes?: string | null;
  details?: Array<{
    id?: number; // If exists, update; if not, create new
    account_id: number;
    amount_period: number;
  }>;
}

interface UpdateBudgetTargetResponse {
  status: boolean;
  message: string;
  data: BudgetTarget;
}

// ============================================================================
// HOOK
// ============================================================================

export const useUpdateBudgetTarget = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateBudgetTargetResponse,
    Error,
    UpdateBudgetTargetPayload
  >({
    mutationFn: async (
      payload: UpdateBudgetTargetPayload,
    ): Promise<UpdateBudgetTargetResponse> => {
      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      const allDetails = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );

      const target = targets.find(t => t.id === payload.id);
      if (!target) {
        throw new Error(`Budget dengan ID ${payload.id} tidak ditemukan`);
      }

      // Update header
      const now = new Date().toISOString();
      const updatedTarget: BudgetTarget = {
        ...target,
        analyst_name: payload.analyst_name ?? target.analyst_name,
        notes: payload.notes ?? target.notes,
        updated_at: now,
      };

      mockDataStore.update(
        BUDGET_TARGET_COLLECTION_KEY,
        payload.id,
        updatedTarget,
      );

      // Update details if provided
      if (payload.details) {
        const existingDetails = allDetails.filter(
          d => d.budget_target_id === payload.id,
        );
        const detailMaxId =
          allDetails.length > 0 ? Math.max(...allDetails.map(d => d.id)) : 0;
        let newIdCounter = detailMaxId + 1;

        // Process each detail in payload
        payload.details.forEach(detailPayload => {
          if (detailPayload.id) {
            // Update existing detail
            const existingDetail = existingDetails.find(
              d => d.id === detailPayload.id,
            );
            if (existingDetail) {
              const updatedDetail: BudgetTargetDetail = {
                ...existingDetail,
                account_id: detailPayload.account_id,
                amount_period: detailPayload.amount_period,
                adjusted_amount: detailPayload.amount_period, // Recalculate later with transfers
              };
              mockDataStore.update(
                BUDGET_TARGET_DETAIL_COLLECTION_KEY,
                detailPayload.id,
                updatedDetail,
              );
            }
          } else {
            // Create new detail
            const newDetail: BudgetTargetDetail = {
              id: newIdCounter++,
              budget_target_id: payload.id,
              account_id: detailPayload.account_id,
              amount_period: detailPayload.amount_period,
              used_amount: 0,
              adjusted_amount: detailPayload.amount_period,
            };
            const detailCollection =
              mockDataStore.getCollection<BudgetTargetDetail>(
                BUDGET_TARGET_DETAIL_COLLECTION_KEY,
              );
            detailCollection.push(newDetail);
            mockDataStore.setCollection(
              BUDGET_TARGET_DETAIL_COLLECTION_KEY,
              detailCollection,
            );
          }
        });

        // Delete details not in payload (optional: implement soft delete if needed)
        const payloadDetailIds = payload.details
          .filter(d => d.id)
          .map(d => d.id!);
        existingDetails.forEach(existing => {
          if (!payloadDetailIds.includes(existing.id)) {
            mockDataStore.hardDelete(
              BUDGET_TARGET_DETAIL_COLLECTION_KEY,
              existing.id,
            );
          }
        });
      }

      // Fetch updated details
      const finalDetails = allDetails.filter(
        d => d.budget_target_id === payload.id,
      );
      updatedTarget.detail_list = finalDetails;

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      return {
        status: true,
        message: 'Budget updated successfully',
        data: updatedTarget,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
