import { useQuery } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  BUDGET_TRANSFER_COLLECTION_KEY,
  BUDGET_TRANSFER_SEED_DATA,
  type BudgetTransfer,
} from '@/lib/mock/seed-data';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

// ============================================================================
// SEED DATA INITIALIZATION
// ============================================================================

function ensureSeeded(): void {
  mockDataStore.seedCollection<BudgetTransfer>(
    BUDGET_TRANSFER_COLLECTION_KEY,
    BUDGET_TRANSFER_SEED_DATA,
  );
}

// ============================================================================
// TYPES
// ============================================================================

interface GetAllBudgetTransferParams {
  page?: number;
  per_page?: number;
  search?: string;
  transfer_year?: number;
  from_month?: number;
  to_month?: number;
  from_account_id?: number;
  to_account_id?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface GetAllBudgetTransferResponse {
  status: boolean;
  message: string;
  data: BudgetTransfer[];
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

export const useGetAllBudgetTransfer = (
  params: GetAllBudgetTransferParams = {},
  enabled = true,
) => {
  return useQuery<GetAllBudgetTransferResponse>({
    queryKey: budgetControlKeys.transfers(params),
    queryFn: async (): Promise<GetAllBudgetTransferResponse> => {
      ensureSeeded();

      const transfers = mockDataStore.getCollection<BudgetTransfer>(
        BUDGET_TRANSFER_COLLECTION_KEY,
      );

      // Filter
      const filtered = transfers.filter(t => {
        if (params.only_deleted && !t.is_deleted) return false;
        if (!params.include_deleted && t.is_deleted) return false;
        if (params.transfer_year && t.transfer_year !== params.transfer_year)
          return false;
        if (params.from_month && t.from_month !== params.from_month)
          return false;
        if (params.to_month && t.to_month !== params.to_month) return false;
        if (
          params.from_account_id &&
          t.from_account_id !== params.from_account_id
        )
          return false;
        if (params.to_account_id && t.to_account_id !== params.to_account_id)
          return false;

        if (params.search) {
          const searchLower = params.search.toLowerCase();
          const matchNumber = t.transaction_number
            .toLowerCase()
            .includes(searchLower);
          const matchDesc = t.description?.toLowerCase().includes(searchLower);
          if (!matchNumber && !matchDesc) return false;
        }

        return true;
      });

      // Sorting
      const sortBy = params.sort_by || 'created_at';
      const sortOrder = params.sort_order || 'desc';
      filtered.sort((a, b) => {
        let aVal: unknown = a[sortBy as keyof BudgetTransfer];
        let bVal: unknown = b[sortBy as keyof BudgetTransfer];

        if (sortBy === 'created_at' || sortBy === 'trans_date') {
          aVal = new Date(aVal as string).getTime();
          bVal = new Date(bVal as string).getTime();
        }

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        }

        const aStr = String(aVal || '');
        const bStr = String(bVal || '');
        return sortOrder === 'asc'
          ? aStr.localeCompare(bStr)
          : bStr.localeCompare(aStr);
      });

      // Pagination
      const page = params.page || 1;
      const perPage = params.per_page || 10;
      const start = (page - 1) * perPage;
      const paginatedData = filtered.slice(start, start + perPage);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 100));

      return {
        status: true,
        message: 'Success',
        data: paginatedData,
        meta: {
          page,
          per_page: perPage,
          total: filtered.length,
          total_pages: Math.ceil(filtered.length / perPage),
        },
      };
    },
    enabled,
  });
};
