import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type {
  AccountBudgetTarget,
  BulkOperationResult,
  BulkUpdateBudgetTargetRequest,
} from './types';

export function useBulkUpdateBudgetTargets() {
  const queryClient = useQueryClient();

  return useMutation<
    BulkOperationResult<AccountBudgetTarget>,
    AxiosError,
    BulkUpdateBudgetTargetRequest
  >({
    mutationFn: async data => {
      const response = await api.generalLedger.put<
        BulkOperationResult<AccountBudgetTarget>
      >('/account-budget-targets/bulk', data);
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
