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

interface BulkCreateBudgetPayload {
  budget_year: number;
  budget_month: number;
  analyst_name?: string | null;
  notes?: string | null;
  items: Array<{
    account_id: number;
    amount_period: number;
  }>;
}

interface BulkCreateBudgetResponse {
  status: boolean;
  message: string;
  data: {
    success_count: number;
    failed_count: number;
    budget_target_id: number;
  };
}

// ============================================================================
// HOOK
// ============================================================================

export const useBulkCreateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation<BulkCreateBudgetResponse, Error, BulkCreateBudgetPayload>({
    mutationFn: async (
      payload: BulkCreateBudgetPayload,
    ): Promise<BulkCreateBudgetResponse> => {
      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );

      // Check duplicate period
      const duplicate = targets.find(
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

      // Generate new target ID
      const newTargetId =
        targets.length > 0 ? Math.max(...targets.map(t => t.id)) + 1 : 100150;

      const now = new Date().toISOString();
      const newTarget: BudgetTarget = {
        id: newTargetId,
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

      // Create details in bulk
      const existingDetails = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );
      const detailStartId =
        existingDetails.length > 0
          ? Math.max(...existingDetails.map(d => d.id)) + 1
          : 1;

      let successCount = 0;
      let failedCount = 0;

      payload.items.forEach((item, index) => {
        try {
          const newDetail: BudgetTargetDetail = {
            id: detailStartId + index,
            budget_target_id: newTargetId,
            account_id: item.account_id,
            amount_period: item.amount_period,
            used_amount: 0,
            adjusted_amount: item.amount_period,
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
          successCount++;
        } catch {
          failedCount++;
        }
      });

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));

      return {
        status: true,
        message: `Bulk create completed: ${successCount} success, ${failedCount} failed`,
        data: {
          success_count: successCount,
          failed_count: failedCount,
          budget_target_id: newTargetId,
        },
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
