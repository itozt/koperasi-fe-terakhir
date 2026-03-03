import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { GetNextNumberRequest, GetNextNumberResponse } from './types';

export function useGetNextAccountNumber(
  params: GetNextNumberRequest,
  options?: { enabled?: boolean },
): UseQueryResult<GetNextNumberResponse, Error> {
  return useQuery({
    queryKey: glAccountKeys.nextNumber(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params.parent_id !== undefined)
        queryString.append('parent_id', params.parent_id.toString());
      queryString.append('account_type_id', params.account_type_id);

      const url = `/gl-accounts/next-number?${queryString.toString()}`;
      return api.generalLedger.get<GetNextNumberResponse>(url);
    },
    enabled: options?.enabled ?? !!params.account_type_id,
    staleTime: 0, // Always fetch fresh for next number
  });
}
