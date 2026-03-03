import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import type { RealizedGainLossParams, RealizedGainLossResponse } from './types';

export function useGetRealizedGainLoss(
  params: RealizedGainLossParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<RealizedGainLossResponse>, Error> {
  return useQuery({
    queryKey: ['realized-gain-loss', params],
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.include_zero_balance !== undefined) {
        queryString.append(
          'include_zero_balance',
          params.include_zero_balance.toString(),
        );
      }

      const response = await api.generalLedger.raw<
        ApiResponse<RealizedGainLossResponse>
      >({
        url: `/reports/general-ledger/realized-gain-loss?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
