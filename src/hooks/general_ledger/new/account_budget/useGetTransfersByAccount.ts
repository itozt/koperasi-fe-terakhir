import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type { AccountBudgetTransfer } from './types';

export function useGetTransfersByAccount(accountId: number) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTransfers.byAccount(accountId),
    queryFn: async () => {
      const response = await api.generalLedger.get<AccountBudgetTransfer[]>(
        `/account-budget-transfers/by-account/${accountId}`,
      );
      return response;
    },
    enabled: !!accountId,
    staleTime: 60 * 1000,
  });
}
