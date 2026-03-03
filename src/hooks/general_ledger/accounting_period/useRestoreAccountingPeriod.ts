import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

export const useRestoreAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.put(`/accountingperiod/restore/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
