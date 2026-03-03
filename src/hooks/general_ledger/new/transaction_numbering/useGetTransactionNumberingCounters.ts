import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { GetCountersResponse } from './types';

export function useGetTransactionNumberingCounters(
  id: number,
  params?: {
    year?: number;
    month?: number;
  },
  options?: { enabled?: boolean },
): UseQueryResult<GetCountersResponse, Error> {
  return useQuery({
    queryKey: transactionNumberingKeys.counters(
      id,
      params?.year,
      params?.month,
    ),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      if (params?.year) queryString.append('year', params.year.toString());
      if (params?.month) queryString.append('month', params.month.toString());

      const url = `/transaction-numberings/${id}/counters${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      return api.generalLedger.get<GetCountersResponse>(url);
    },
    enabled: options?.enabled ?? !!id,
  });
}
