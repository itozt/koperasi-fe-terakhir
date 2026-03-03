import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { BalanceSheetParams, BalanceSheetResponse } from './types';

export function useGetBalanceSheet(
  params: BalanceSheetParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<BalanceSheetResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.balanceSheet(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('as_of_date', params.as_of_date);

      if (params.comparison_date) {
        queryString.append('comparison_date', params.comparison_date);
      }

      const response = await api.generalLedger.raw<
        ApiResponse<BalanceSheetResponse>
      >({
        url: `/reports/balance-sheet?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.as_of_date,
    staleTime: 5 * 60 * 1000,
  });
}
