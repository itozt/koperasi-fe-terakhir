import { useQuery } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TARGET_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_COLLECTION_KEY,
  BUDGET_TARGET_DETAIL_SEED_DATA,
  BUDGET_TARGET_SEED_DATA,
  type BudgetTarget,
  type BudgetTargetDetail,
  enrichBudgetWithDetails,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// Re-export types for component use
export type { BudgetTarget, BudgetTargetDetail };

// ============================================================================
// SEED DATA INITIALIZATION
// ============================================================================

function ensureSeeded(): void {
  mockDataStore.seedCollection<BudgetTarget>(
    BUDGET_TARGET_COLLECTION_KEY,
    BUDGET_TARGET_SEED_DATA,
  );
  mockDataStore.seedCollection<BudgetTargetDetail>(
    BUDGET_TARGET_DETAIL_COLLECTION_KEY,
    BUDGET_TARGET_DETAIL_SEED_DATA,
  );
}

// ============================================================================
// TYPES
// ============================================================================

interface GetAllBudgetTargetParams {
  page?: number;
  per_page?: number;
  search?: string;
  budget_year?: number;
  budget_month?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface GetAllBudgetTargetResponse {
  status: boolean;
  message: string;
  data: BudgetTarget[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

// ============================================================================
// HOOK
// ============================================================================

export const useGetAllBudgetTarget = (
  params: GetAllBudgetTargetParams = {},
  enabled = true,
) => {
  return useQuery<GetAllBudgetTargetResponse>({
    queryKey: budgetControlKeys.list(params),
    queryFn: async (): Promise<GetAllBudgetTargetResponse> => {
      ensureSeeded();

      const targets = mockDataStore.getCollection<BudgetTarget>(
        BUDGET_TARGET_COLLECTION_KEY,
      );
      const details = mockDataStore.getCollection<BudgetTargetDetail>(
        BUDGET_TARGET_DETAIL_COLLECTION_KEY,
      );

      // Filter
      const filtered = targets.filter(t => {
        // Deleted filter
        if (params.only_deleted && !t.is_deleted) return false;
        if (!params.include_deleted && t.is_deleted) return false;

        // Year filter
        if (params.budget_year && t.budget_year !== params.budget_year)
          return false;

        // Month filter
        if (params.budget_month && t.budget_month !== params.budget_month)
          return false;

        // Search filter (analyst_name, notes)
        if (params.search) {
          const searchLower = params.search.toLowerCase();
          const matchAnalyst = t.analyst_name
            ?.toLowerCase()
            .includes(searchLower);
          const matchNotes = t.notes?.toLowerCase().includes(searchLower);
          if (!matchAnalyst && !matchNotes) return false;
        }

        return true;
      });

      // Sorting
      const sortBy = params.sort_by || 'created_at';
      const sortOrder = params.sort_order || 'desc';
      filtered.sort((a, b) => {
        let aVal: unknown = a[sortBy as keyof BudgetTarget];
        let bVal: unknown = b[sortBy as keyof BudgetTarget];

        // Handle date strings
        if (sortBy === 'created_at' || sortBy === 'updated_at') {
          aVal = new Date(aVal as string).getTime();
          bVal = new Date(bVal as string).getTime();
        }

        // Handle numbers
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        }

        // Handle strings
        const aStr = String(aVal || '');
        const bStr = String(bVal || '');
        return sortOrder === 'asc'
          ? aStr.localeCompare(bStr)
          : bStr.localeCompare(aStr);
      });

      // Enrich with details
      const enriched = filtered.map(t => enrichBudgetWithDetails(t, details));

      // Pagination (client-side)
      const page = params.page || 1;
      const perPage = params.per_page || 10;

      // If per_page is -1, return all data
      const paginatedData =
        perPage === -1
          ? enriched
          : enriched.slice(
              (page - 1) * perPage,
              (page - 1) * perPage + perPage,
            );

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 100));

      return {
        status: true,
        message: 'Success',
        data: paginatedData,
        meta: {
          page,
          per_page: perPage,
          total: enriched.length,
          total_pages:
            perPage === -1 ? 1 : Math.ceil(enriched.length / perPage),
        },
      };
    },
    enabled,
  });
};
