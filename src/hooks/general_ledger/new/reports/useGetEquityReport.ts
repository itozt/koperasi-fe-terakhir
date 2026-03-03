import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { EquityReportParams, EquityReportResponse } from './types';

export function useGetEquityReport(
  params: EquityReportParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<EquityReportResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.equityReport(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      const response = await api.generalLedger.raw<
        ApiResponse<EquityReportResponse>
      >({
        url: `/reports/equity?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
