import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type { CreateAccountingPeriodPayload } from '@/helpers/utils/general_ledger';

interface BulkCreateAccountingPeriodPayload {
  items: CreateAccountingPeriodPayload[];
}

export const useBulkCreateAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BulkCreateAccountingPeriodPayload) => {
      return api.generalLedger.post('/accountingperiod/bulk', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
