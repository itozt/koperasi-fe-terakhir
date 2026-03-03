import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTargetSummary } from './types';

export function useGetBudgetTargetSummary(id: number) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTargets.summary(id),
    queryFn: async () => {
      const response = await api.generalLedger.get<AccountBudgetTargetSummary>(
        `/account-budget-targets/${id}/summary`,
      );
      return response;
    },
    enabled: !!id,
    staleTime: 60 * 1000, // 1 minute
  });
}
