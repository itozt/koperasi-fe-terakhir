import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { transactionNumberingKeys } from './query-keys';
import type {
  TransactionNumbering,
  TransactionNumberingQueryParams,
} from './types';

export function useSearchTransactionNumberings(
  params?: TransactionNumberingQueryParams,
): UseQueryResult<PaginatedResponse<TransactionNumbering>, Error> {
  return useQuery({
    queryKey: transactionNumberingKeys.search(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.search) queryString.append('search', params.search);

      const url = `/transaction-numberings/search${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.raw<
        PaginatedResponse<TransactionNumbering>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
