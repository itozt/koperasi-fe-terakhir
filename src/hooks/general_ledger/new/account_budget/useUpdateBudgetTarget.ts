import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTarget, UpdateBudgetTargetRequest } from './types';

export function useUpdateBudgetTarget() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountBudgetTarget,
    AxiosError,
    { id: number; data: UpdateBudgetTargetRequest }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.generalLedger.put<AccountBudgetTarget>(
        `/account-budget-targets/${id}`,
        data,
      );
      return response;
    },
    onSuccess: (_, variables) => {
      // Invalidate specific item and lists
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.byId(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.list(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.search(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.monitoring.list(),
      });
    },
  });
}
