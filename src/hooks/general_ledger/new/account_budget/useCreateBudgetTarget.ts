import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTarget, CreateBudgetTargetRequest } from './types';

export function useCreateBudgetTarget() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountBudgetTarget,
    AxiosError,
    CreateBudgetTargetRequest
  >({
    mutationFn: async data => {
      const response = await api.generalLedger.post<AccountBudgetTarget>(
        '/account-budget-targets',
        data,
      );
      return response;
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.list(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.dropdown(),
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
