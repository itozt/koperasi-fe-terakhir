import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTarget } from './types';

export function useGetBudgetTargetById(
  id: number,
  includeDeleted: boolean = false,
) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTargets.byId(id, includeDeleted),
    queryFn: async () => {
      const url = `/account-budget-targets/${id}${includeDeleted ? '?include_deleted=true' : ''}`;
      const response = await api.generalLedger.get<AccountBudgetTarget>(url);
      return response;
    },
    enabled: !!id,
    staleTime: 60 * 1000, // 1 minute
  });
}
