import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';

export function useHardDeleteBudgetTarget() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number>({
    mutationFn: async id => {
      await api.generalLedger.delete(`/account-budget-targets/${id}/hard`);
    },
    onSuccess: (_, id) => {
      queryClient.removeQueries({
        queryKey: accountBudgetKeys.budgetTargets.byId(id),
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
