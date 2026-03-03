import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type { BudgetControlMini } from '@/helpers/utils/general_ledger/budget_control';

export const useGetBudgetControlByPeriod = (
  periodId: number,
  enabled = true,
) => {
  return useQuery<BudgetControlMini[]>({
    queryKey: budgetControlKeys.byPeriod(periodId),
    queryFn: async () => {
      const response = await api.generalLedger.get(
        `/budgetcontrol/period/${periodId}`,
      );
      // API returns { data: [...] }
      return (response as unknown as { data: BudgetControlMini[] }).data;
    },
    enabled: enabled && !!periodId,
  });
};
