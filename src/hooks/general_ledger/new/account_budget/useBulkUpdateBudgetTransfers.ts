import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type {
  AccountBudgetTransfer,
  BulkOperationResult,
  BulkUpdateBudgetTransferRequest,
} from './types';

export function useBulkUpdateBudgetTransfers() {
  const queryClient = useQueryClient();

  return useMutation<
    BulkOperationResult<AccountBudgetTransfer>,
    AxiosError,
    BulkUpdateBudgetTransferRequest
  >({
    mutationFn: async data => {
      const response = await api.generalLedger.put<
        BulkOperationResult<AccountBudgetTransfer>
      >('/account-budget-transfers/bulk', data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTransfers.list(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTransfers.search(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.list(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.monitoring.list(),
      });
    },
  });
}
