import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { HppReportParams, HppReportResponse } from './types';

export function useGetHppReport(
  params: HppReportParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<HppReportResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.hppReport(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      const response = await api.generalLedger.raw<
        ApiResponse<HppReportResponse>
      >({
        url: `/reports/hpp?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
