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

interface CreateBudgetTargetPayload {
  budget_year: number;
  budget_month: number;
  analyst_name?: string | null;
  notes?: string | null;
  details: Array<{
    account_id: number;
    amount_period: number;
  }>;
}

interface CreateBudgetTargetResponse {
  status: boolean;
  message: string;
  data: BudgetTarget;
}

// ============================================================================
// HOOK
// ============================================================================

export const useCreateBudgetTarget = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateBudgetTargetResponse,
    Error,
    CreateBudgetTargetPayload
  >({
    mutationFn: async (
      payload: CreateBudgetTargetPayload,
    ): Promise<CreateBudgetTargetResponse> => {
      // Get existing collections
      const existingTargets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );

      // Validate: No duplicate period
      const duplicate = existingTargets.find(
        t =>
          t.budget_year === payload.budget_year &&
          t.budget_month === payload.budget_month &&
          !t.is_deleted,
      );

      if (duplicate) {
        throw new Error(
          `Budget untuk periode ${payload.budget_month}/${payload.budget_year} sudah ada`,
        );
      }

      // Generate new ID
      const newId =
        existingTargets.length > 0
          ? Math.max(...existingTargets.map(t => t.id)) + 1
          : 100150;

      // Create header
      const now = new Date().toISOString();
      const newTarget: BudgetTarget = {
        id: newId,
        budget_year: payload.budget_year,
        budget_month: payload.budget_month,
        scope_type: 'GENERAL',
        analyst_name: payload.analyst_name || null,
        notes: payload.notes || null,
        is_deleted: false,
        created_at: now,
        updated_at: now,
      };

      const collection = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      collection.push(newTarget);
      mockDataStore.setCollection(BUDGET_TARGET_COLLECTION_KEY, collection);

      // Create details
      const existingDetails = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );
      const detailStartId =
        existingDetails.length > 0
          ? Math.max(...existingDetails.map(d => d.id)) + 1
          : 1;

      const newDetails: BudgetTargetDetail[] = payload.details.map(
        (d, index) => ({
          id: detailStartId + index,
          budget_target_id: newId,
          account_id: d.account_id,
          amount_period: d.amount_period,
          used_amount: 0, // Initial: no realization
          adjusted_amount: d.amount_period, // Initial: same as amount_period
        }),
      );

      newDetails.forEach(detail => {
        const detailCollection =
          mockDataStore.getCollection<BudgetTargetDetail>(
            BUDGET_TARGET_DETAIL_COLLECTION_KEY,
          );
        detailCollection.push(detail);
        mockDataStore.setCollection(
          BUDGET_TARGET_DETAIL_COLLECTION_KEY,
          detailCollection,
        );
      });

      // Enrich response with details
      newTarget.detail_list = newDetails;

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      return {
        status: true,
        message: 'Budget created successfully',
        data: newTarget,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
