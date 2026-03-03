import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { TrialBalanceParams, TrialBalanceResponse } from './types';

export function useGetTrialBalance(
  params: TrialBalanceParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<TrialBalanceResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.trialBalance(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('as_of_date', params.as_of_date);

      if (params.include_zero_balance !== undefined) {
        queryString.append(
          'include_zero_balance',
          params.include_zero_balance.toString(),
        );
      }

      const response = await api.generalLedger.raw<
        ApiResponse<TrialBalanceResponse>
      >({
        url: `/reports/trial-balance?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.as_of_date,
    staleTime: 5 * 60 * 1000,
  });
}
