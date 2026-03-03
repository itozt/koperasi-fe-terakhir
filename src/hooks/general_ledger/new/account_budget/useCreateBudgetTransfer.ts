import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type {
  AccountBudgetTransfer,
  CreateBudgetTransferRequest,
} from './types';

export function useCreateBudgetTransfer() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountBudgetTransfer,
    AxiosError,
    CreateBudgetTransferRequest
  >({
    mutationFn: async data => {
      const response = await api.generalLedger.post<AccountBudgetTransfer>(
        '/account-budget-transfers',
        data,
      );
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTransfers.list(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTransfers.dropdown(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTransfers.search(),
      });
      // Invalidate relevant budget targets as well since available amount changed
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTargets.list(),
      });
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.monitoring.list(),
      });
    },
  });
}
