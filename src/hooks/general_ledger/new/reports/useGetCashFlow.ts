import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { CashFlowParams, CashFlowResponse } from './types';

export function useGetCashFlow(
  params: CashFlowParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<CashFlowResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.cashFlow(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.method) queryString.append('method', params.method);

      const response = await api.generalLedger.raw<
        ApiResponse<CashFlowResponse>
      >({
        url: `/reports/cash-flow?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
