import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type {
  AccountBudgetTransfer,
  UpdateBudgetTransferRequest,
} from './types';

export function useUpdateBudgetTransfer() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountBudgetTransfer,
    AxiosError,
    { id: number; data: UpdateBudgetTransferRequest }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.generalLedger.put<AccountBudgetTransfer>(
        `/account-budget-transfers/${id}`,
        data,
      );
      return response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: accountBudgetKeys.budgetTransfers.byId(variables.id),
      });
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
