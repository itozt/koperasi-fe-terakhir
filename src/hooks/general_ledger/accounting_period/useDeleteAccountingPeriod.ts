import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

interface DeleteAccountingPeriodParams {
  id: number;
  hard?: boolean;
}

export const useDeleteAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, hard = false }: DeleteAccountingPeriodParams) => {
      const endpoint = hard
        ? `/accountingperiod/hard/${id}`
        : `/accountingperiod/soft/${id}`;
      return api.generalLedger.delete(endpoint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
