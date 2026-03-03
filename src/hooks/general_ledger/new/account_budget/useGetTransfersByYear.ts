import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTransfer } from './types';

export function useGetTransfersByYear(year: number) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTransfers.byYear(year),
    queryFn: async () => {
      const response = await api.generalLedger.get<AccountBudgetTransfer[]>(
        `/account-budget-transfers/by-year/${year}`,
      );
      return response;
    },
    enabled: !!year,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
