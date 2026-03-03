import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { accountingPeriodKeys } from '@/hooks/general_ledger/query-keys';

import type { AccountingPeriod } from '@/helpers/utils/general_ledger';

/**
 * CRITICAL HOOK: Used for journal posting validation
 * Returns the currently open accounting period
 */
export const useGetOpenPeriod = () => {
  return useQuery({
    queryKey: accountingPeriodKeys.active(),
    queryFn: async () => {
      const response = await api.generalLedger.get('/accountingperiod/open');
      return (response as { data: { data: AccountingPeriod } }).data.data;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};
