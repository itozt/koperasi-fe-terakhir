import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { TransactionNumberingDropdown } from './types';

export function useGetTransactionNumberingDropdown(params?: {
  search?: string;
  only_suspended?: boolean;
}): UseQueryResult<TransactionNumberingDropdown[], Error> {
  return useQuery({
    queryKey: transactionNumberingKeys.dropdown(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.search) queryString.append('search', params.search);
      if (params?.only_suspended !== undefined)
        queryString.append('only_suspended', params.only_suspended.toString());

      const url = `/transaction-numberings/dropdown${queryString.toString() ? `?${queryString.toString()}` : ''}`;
      return api.generalLedger.get<TransactionNumberingDropdown[]>(url);
    },
    staleTime: 15 * 60 * 1000,
  });
}
