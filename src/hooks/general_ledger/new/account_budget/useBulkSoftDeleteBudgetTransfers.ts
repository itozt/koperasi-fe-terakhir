import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';
import {
  budgetMonitoringKeys,
  budgetTargetKeys,
  budgetTransferKeys,
} from '@/hooks/general_ledger/new/account_budget/query-keys';

export function useBulkSoftDeleteBudgetTransfers() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number[]>({
    mutationFn: async ids => {
      await api.generalLedger.delete('/account-budget-transfers/bulk', {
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
