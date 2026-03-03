import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type {
  BudgetControlResponse,
  CreateBudgetControlPayload,
} from '@/helpers/utils/general_ledger';

export const useCreateBudgetControl = () => {
  const queryClient = useQueryClient();

  return useMutation<BudgetControlResponse, Error, CreateBudgetControlPayload>({
    mutationFn: async (payload: CreateBudgetControlPayload) => {
      const response = await api.generalLedger.raw<BudgetControlResponse>({
        url: '/budgetcontrol',
        method: 'POST',
        data: payload,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.lists() });
    },
  });
};
