import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

interface BulkDeleteAccountingPeriodPayload {
  ids: number[];
  hard?: boolean;
}

export const useBulkDeleteAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ids,
      hard = false,
    }: BulkDeleteAccountingPeriodPayload) => {
      const endpoint = hard
        ? '/accountingperiod/bulk/hard'
        : '/accountingperiod/bulk/soft';
      return api.generalLedger.delete(endpoint, {
        data: { ids },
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
