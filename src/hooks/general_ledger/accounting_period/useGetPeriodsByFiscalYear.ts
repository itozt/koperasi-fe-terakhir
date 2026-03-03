import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { accountingPeriodKeys } from '@/hooks/general_ledger/query-keys';

import type { AccountingPeriod } from '@/helpers/utils/general_ledger';

export const useGetPeriodsByFiscalYear = (
  fiscalYearPkid: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: accountingPeriodKeys.byFiscalYear(fiscalYearPkid),
    queryFn: async () => {
      const response = await api.generalLedger.get(
        `/accountingperiod/fiscalyear/${fiscalYearPkid}`,
      );
      return (response as { data: { data: AccountingPeriod[] } }).data.data;
    },
    enabled: enabled && !!fiscalYearPkid,
  });
};
