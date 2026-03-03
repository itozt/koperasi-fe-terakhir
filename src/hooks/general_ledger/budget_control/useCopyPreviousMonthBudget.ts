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

interface CopyPreviousMonthPayload {
  from_year: number;
  from_month: number;
  to_year: number;
  to_month: number;
}

interface CopyPreviousMonthResponse {
  status: boolean;
  message: string;
  copied_count: number;
}

// ============================================================================
// HOOK
// ============================================================================

export const useCopyPreviousMonthBudget = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CopyPreviousMonthResponse,
    Error,
    CopyPreviousMonthPayload
  >({
    mutationFn: async (
      payload: CopyPreviousMonthPayload,
    ): Promise<CopyPreviousMonthResponse> => {
      // Fetch source budget
      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );

      const sourceTarget = targets.find(
        t =>
          t.budget_year === payload.from_year &&
          t.budget_month === payload.from_month,
      );

      if (!sourceTarget) {
        throw new Error(
          `Budget untuk bulan ${payload.from_month}/${payload.from_year} tidak ditemukan`,
        );
      }

      // Check if destination already exists
      const existingTarget = targets.find(
        t =>
          t.budget_year === payload.to_year &&
          t.budget_month === payload.to_month,
      );

      if (existingTarget) {
        throw new Error(
          `Budget untuk bulan ${payload.to_month}/${payload.to_year} sudah ada`,
        );
      }

      // Get source details
      const details = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );

      const sourceDetails = details.filter(
        d => d.budget_target_id === sourceTarget.id,
      );

      if (sourceDetails.length === 0) {
        throw new Error('Tidak ada detail budget untuk dicopy');
      }

      // Create new budget target
      const newTargetId =
        targets.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      const now = new Date().toISOString();

      const newTarget: BudgetTarget = {
        id: newTargetId,
        budget_year: payload.to_year,
        budget_month: payload.to_month,
        scope_type: 'GENERAL',
        analyst_name: sourceTarget.analyst_name,
        notes: `Copied from ${payload.from_month}/${payload.from_year}`,
        is_deleted: false,
        created_at: now,
        updated_at: now,
      };

      const targetCollection = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      targetCollection.push(newTarget);
      mockDataStore.setCollection(
        BUDGET_TARGET_COLLECTION_KEY,
        targetCollection,
      );

      // Copy details
      const maxDetailId = details.reduce((max, d) => Math.max(max, d.id!), 0);
      let copiedCount = 0;

      sourceDetails.forEach((detail, index) => {
        const newDetail: BudgetTargetDetail = {
          id: maxDetailId + index + 1,
          budget_target_id: newTargetId,
          account_id: detail.account_id,
          account_number: detail.account_number,
          account_name: detail.account_name,
          amount_period: detail.amount_period, // Copy original amount
          used_amount: 0, // Reset used amount
          adjusted_amount: detail.amount_period, // Start with same as amount_period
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
        copiedCount++;
      });

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      return {
        status: true,
        message: `Successfully copied ${copiedCount} budget items`,
        copied_count: copiedCount,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.all });
    },
  });
};
