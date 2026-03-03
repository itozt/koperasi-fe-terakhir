import { useMutation } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type {
  CheckBudgetPayload,
  CheckBudgetResponse,
} from '@/helpers/utils/general_ledger/budget_control';

export const useCheckBudget = () => {
  return useMutation<CheckBudgetResponse, Error, CheckBudgetPayload>({
    mutationFn: async (params: CheckBudgetPayload) => {
      const response = await api.generalLedger.raw<CheckBudgetResponse>({
        url: '/budgetcontrol/check',
        method: 'GET',
        params,
      });
      return response.data;
    },
  });
};
