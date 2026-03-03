import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type { UpdateAccountingPeriodPayload } from '@/helpers/utils/general_ledger';

interface BulkUpdateAccountingPeriodPayload {
  items: UpdateAccountingPeriodPayload[];
}

export const useBulkUpdateAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BulkUpdateAccountingPeriodPayload) => {
      return api.generalLedger.put('/accountingperiod/bulk', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
