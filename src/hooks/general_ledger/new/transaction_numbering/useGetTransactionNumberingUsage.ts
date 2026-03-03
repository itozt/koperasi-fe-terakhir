import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { transactionNumberingKeys } from './query-keys';
import type { TransactionUsage } from './types';

export function useGetTransactionNumberingUsage(
  id: number,
  params?: {
    page?: number;
    per_page?: number;
    year?: number;
    month?: number;
  },
  options?: { enabled?: boolean },
): UseQueryResult<PaginatedResponse<TransactionUsage>, Error> {
  return useQuery({
    queryKey: transactionNumberingKeys.usage(id, params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.year) queryString.append('year', params.year.toString());
      if (params?.month) queryString.append('month', params.month.toString());

      const url = `/transaction-numberings/${id}/usage${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.raw<
        PaginatedResponse<TransactionUsage>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    enabled: options?.enabled ?? !!id,
  });
}
