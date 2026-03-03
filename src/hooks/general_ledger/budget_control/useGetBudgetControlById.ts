import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type { BudgetControl } from '@/helpers/utils/general_ledger/budget_control';

export const useGetBudgetControlById = (id: number, enabled = true) => {
  return useQuery<BudgetControl>({
    queryKey: budgetControlKeys.detail(id),
    queryFn: async () => {
      const response = await api.generalLedger.get(`/budgetcontrol/${id}`, {
        params: { includeDeleted: true },
      });
      return (response as unknown as { data: BudgetControl }).data;
    },
    enabled: enabled && !!id,
  });
};
