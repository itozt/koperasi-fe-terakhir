import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type { UpdateAccountingPeriodPayload } from '@/helpers/utils/general_ledger';

interface UpdateAccountingPeriodParams {
  id: number;
  payload: UpdateAccountingPeriodPayload;
}

export const useUpdateAccountingPeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: UpdateAccountingPeriodParams) => {
      return api.generalLedger.put(`/accountingperiod/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: query => query.queryKey[0] === 'gl-accounting-periods',
        refetchType: 'active',
      });
    },
  });
};
