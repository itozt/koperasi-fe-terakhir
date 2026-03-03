import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type { BudgetControl } from '@/helpers/utils/general_ledger';

export const useGetBudgetVariance = (
  fiscalYearPkid: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: budgetControlKeys.variance(fiscalYearPkid),
    queryFn: async () => {
      const response = await api.generalLedger.get(
        `/budget-control/variance/fiscalyear/${fiscalYearPkid}`,
      );
      // Returns list of items with HIGH variance or simple summary
      return (response as { data: { data: BudgetControl[] } }).data.data;
    },
    enabled: enabled && !!fiscalYearPkid,
  });
};
