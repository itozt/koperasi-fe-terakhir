import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

interface ReopenAccountingPeriodParams {
  id: number;
  reason?: string;
}

export const useReopenPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: ReopenAccountingPeriodParams) => {
      return api.generalLedger.put(`/accountingperiod/reopen/${id}`, {
        reason,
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
