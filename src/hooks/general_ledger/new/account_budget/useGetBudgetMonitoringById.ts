import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { budgetMonitoringKeys } from './query-keys';
import type { BudgetMonitoringItem } from './types';

export function useGetBudgetMonitoringById(id: number, enabled = true) {
  return useQuery({
    queryKey: budgetMonitoringKeys.byId(id),
    queryFn: async () => {
      const response = await api.generalLedger.get<BudgetMonitoringItem>(
        `/account-budget-targets/monitoring/${id}`,
      );
      return response;
    },
    enabled: enabled && !!id,
    staleTime: 60 * 1000,
  });
}
