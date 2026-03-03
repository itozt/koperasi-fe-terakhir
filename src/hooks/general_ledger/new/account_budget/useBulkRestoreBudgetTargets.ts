import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { budgetMonitoringKeys, budgetTargetKeys } from './query-keys';

export function useBulkRestoreBudgetTargets() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number[]>({
    mutationFn: async ids => {
      await api.generalLedger.post('/account-budget-targets/bulk/restore', ids);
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
