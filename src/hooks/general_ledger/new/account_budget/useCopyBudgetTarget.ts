import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTarget, CopyBudgetTargetParams } from './types';

export function useCopyBudgetTarget() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountBudgetTarget,
    AxiosError,
    { id: number; params: CopyBudgetTargetParams }
  >({
    mutationFn: async ({ id, params }) => {
      const queryParams = new URLSearchParams();
      queryParams.append('new_year', params.new_year.toString());
      queryParams.append('new_month', params.new_month.toString());

      const response = await api.generalLedger.post<AccountBudgetTarget>(
        `/account-budget-targets/${id}/copy?${queryParams.toString()}`,
      );
      return response;
    },
    onSuccess: () => {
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
