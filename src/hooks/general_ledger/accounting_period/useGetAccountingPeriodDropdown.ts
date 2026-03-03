import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { accountingPeriodKeys } from '@/hooks/general_ledger/query-keys';

import type { AccountingPeriodMini } from '@/helpers/utils/general_ledger';

export const useGetAccountingPeriodDropdown = () => {
  return useQuery({
    queryKey: [...accountingPeriodKeys.all, 'dropdown'],
    queryFn: async () => {
      const response = await api.generalLedger.get<AccountingPeriodMini[]>(
        '/accountingperiod/dropdown',
      );
      return response;
    },
  });
};
