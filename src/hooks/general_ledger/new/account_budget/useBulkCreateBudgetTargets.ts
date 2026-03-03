import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { budgetMonitoringKeys, budgetTargetKeys } from './query-keys';
import type {
  AccountBudgetTarget,
  BulkCreateBudgetTargetRequest,
  BulkOperationResult,
} from './types';

export function useBulkCreateBudgetTargets() {
  const queryClient = useQueryClient();

  return useMutation<
    BulkOperationResult<AccountBudgetTarget>,
    AxiosError,
    BulkCreateBudgetTargetRequest
  >({
    mutationFn: async data => {
      const response = await api.generalLedger.post<
        BulkOperationResult<AccountBudgetTarget>
      >('/account-budget-targets/bulk', data);
      return response;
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
