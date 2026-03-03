import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import {
  budgetMonitoringKeys,
  budgetTargetKeys,
  budgetTransferKeys,
} from './query-keys';

export function useBulkRestoreBudgetTransfers() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number[]>({
    mutationFn: async ids => {
      await api.generalLedger.post(
        '/account-budget-transfers/bulk/restore',
        ids,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: budgetTransferKeys.list(),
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
