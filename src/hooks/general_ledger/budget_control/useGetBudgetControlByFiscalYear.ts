import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type { BudgetControl } from '@/helpers/utils/general_ledger';

export const useGetBudgetControlByFiscalYear = (
  fiscalYearPkid: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: budgetControlKeys.byFiscalYear(fiscalYearPkid),
    queryFn: async () => {
      const response = await api.generalLedger.get(
        `/budget-control/fiscalyear/${fiscalYearPkid}`,
      );
      return (response as { data: { data: BudgetControl[] } }).data.data;
    },
    enabled: enabled && !!fiscalYearPkid,
  });
};
