import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

export const useRestoreBudgetControl = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.put(`/budgetcontrol/restore/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: budgetControlKeys.lists(),
      });
    },
  });
};
