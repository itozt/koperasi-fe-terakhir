import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { budgetMonitoringKeys, budgetTargetKeys } from './query-keys';

export function useBulkSoftDeleteBudgetTargets() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number[]>({
    mutationFn: async ids => {
      // Axios delete with body requires 'data' field in config
      await api.generalLedger.delete('/account-budget-targets/bulk', {
        data: ids,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: budgetTargetKeys.list(),
      });
      queryClient.invalidateQueries({
        queryKey: budgetTargetKeys.search(),
      });
      queryClient.invalidateQueries({
        queryKey: budgetMonitoringKeys.list(),
      });
    },
  });
}
