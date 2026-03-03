import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { BudgetTargetValidationResult } from './types';

export function useValidateBudgetTarget(id: number) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTargets.validate(id),
    queryFn: async () => {
      const response =
        await api.generalLedger.get<BudgetTargetValidationResult>(
          `/account-budget-targets/${id}/validate`,
        );
      return response;
    },
    enabled: !!id,
    staleTime: 0, // Always fresh for validation
  });
}
