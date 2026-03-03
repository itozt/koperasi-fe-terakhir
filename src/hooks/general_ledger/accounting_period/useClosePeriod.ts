import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

interface CloseAccountingPeriodParams {
  id: number;
  calculate_closing_balances?: boolean;
}

export const useClosePeriod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      calculate_closing_balances = false,
    }: CloseAccountingPeriodParams) => {
      return api.generalLedger.put(`/accountingperiod/close/${id}`, {
        calculate_closing_balances,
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
