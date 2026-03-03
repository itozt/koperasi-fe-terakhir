import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

interface DeleteParams {
  id: number;
  mode?: 'soft' | 'hard';
}

export const useDeleteBudgetControl = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, mode = 'soft' }: DeleteParams) => {
      const endpoint =
        mode === 'hard'
          ? `/budgetcontrol/hard/${id}`
          : `/budgetcontrol/soft/${id}`;
      const response = await api.generalLedger.delete(endpoint);
      return (response as { data: { data: unknown } }).data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.lists() });
    },
  });
};
