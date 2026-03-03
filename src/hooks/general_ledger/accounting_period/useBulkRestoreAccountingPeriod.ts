import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

export const useBulkRestoreAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: number[]) => {
      return api.generalLedger.put('/accountingperiod/bulk/restore', {
        ids,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
