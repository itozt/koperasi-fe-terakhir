import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { accountingPeriodKeys } from '@/hooks/general_ledger/query-keys';

import type { AccountingPeriod } from '@/helpers/utils/general_ledger';

export const useGetAccountingPeriodById = (id: number, enabled = true) => {
  return useQuery({
    queryKey: accountingPeriodKeys.detail(id),
    queryFn: async () => {
      return api.generalLedger.get<AccountingPeriod>(
        `/accountingperiod/${id}`,
        {
          params: { includeDeleted: true },
        },
      );
    },
    enabled: enabled && !!id,
  });
};
