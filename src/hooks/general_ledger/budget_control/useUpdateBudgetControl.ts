import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type {
  BudgetControlResponse,
  UpdateBudgetControlPayload,
} from '@/helpers/utils/general_ledger';

export const useUpdateBudgetControl = () => {
  const queryClient = useQueryClient();

  return useMutation<
    BudgetControlResponse,
    Error,
    UpdateBudgetControlPayload & { id: number }
  >({
    mutationFn: async (
      payload: UpdateBudgetControlPayload & { id: number },
    ) => {
      const { id, ...data } = payload;
      const response = await api.generalLedger.raw<BudgetControlResponse>({
        url: `/budgetcontrol/${id}`,
        method: 'PUT',
        data,
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: budgetControlKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: budgetControlKeys.detail(variables.id),
      });
    },
  });
};
