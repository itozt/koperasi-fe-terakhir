import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import {
  budgetMonitoringKeys,
  budgetTargetKeys,
  budgetTransferKeys,
} from './query-keys';

export function useBulkHardDeleteBudgetTransfers() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number[]>({
    mutationFn: async ids => {
      await api.generalLedger.delete('/account-budget-transfers/bulk/hard', {
        data: ids,
      });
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
