import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import {
  budgetMonitoringKeys,
  budgetTargetKeys,
  budgetTransferKeys,
} from './query-keys';
import type {
  AccountBudgetTransfer,
  BulkCreateBudgetTransferRequest,
  BulkOperationResult,
} from './types';

export function useBulkCreateBudgetTransfers() {
  const queryClient = useQueryClient();

  return useMutation<
    BulkOperationResult<AccountBudgetTransfer>,
    AxiosError,
    BulkCreateBudgetTransferRequest
  >({
    mutationFn: async data => {
      const response = await api.generalLedger.post<
        BulkOperationResult<AccountBudgetTransfer>
      >('/account-budget-transfers/bulk', data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: budgetTransferKeys.list(),
      });
      queryClient.invalidateQueries({
        queryKey: budgetTransferKeys.search(),
      });
      queryClient.invalidateQueries({
        queryKey: budgetTargetKeys.list(),
      });
      queryClient.invalidateQueries({
        queryKey: budgetMonitoringKeys.list(),
      });
    },
  });
}
