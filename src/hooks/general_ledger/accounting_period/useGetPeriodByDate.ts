import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { accountingPeriodKeys } from '@/hooks/general_ledger/query-keys';

import type { AccountingPeriod } from '@/helpers/utils/general_ledger';

export const useGetPeriodByDate = (date: string, enabled = true) => {
  return useQuery({
    queryKey: [...accountingPeriodKeys.all, 'by-date', date],
    queryFn: async () => {
      const response = await api.generalLedger.get('/accountingperiod/date', {
        params: { date },
      });
      return (response as { data: { data: AccountingPeriod } }).data.data;
    },
    enabled: enabled && !!date,
  });
};
