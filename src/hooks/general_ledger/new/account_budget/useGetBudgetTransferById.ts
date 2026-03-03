import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTransfer } from './types';

export function useGetBudgetTransferById(
  id: number,
  includeDeleted: boolean = false,
) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTransfers.byId(id, includeDeleted),
    queryFn: async () => {
      const url = `/account-budget-transfers/${id}${includeDeleted ? '?include_deleted=true' : ''}`;
      const response = await api.generalLedger.get<AccountBudgetTransfer>(url);
      return response;
    },
    enabled: !!id,
    staleTime: 60 * 1000, // 1 minute
  });
}
