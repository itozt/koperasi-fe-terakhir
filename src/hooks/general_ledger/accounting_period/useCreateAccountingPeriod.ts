import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type { CreateAccountingPeriodPayload } from '@/helpers/utils/general_ledger';

export const useCreateAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateAccountingPeriodPayload) => {
      return api.generalLedger.post('/accountingperiod', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
