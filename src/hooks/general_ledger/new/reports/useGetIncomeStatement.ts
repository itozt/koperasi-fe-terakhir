import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { IncomeStatementParams, IncomeStatementResponse } from './types';

export function useGetIncomeStatement(
  params: IncomeStatementParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<IncomeStatementResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.incomeStatement(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.comparison_start_date) {
        queryString.append(
          'comparison_start_date',
          params.comparison_start_date,
        );
      }
      if (params.comparison_end_date) {
        queryString.append('comparison_end_date', params.comparison_end_date);
      }

      const response = await api.generalLedger.raw<
        ApiResponse<IncomeStatementResponse>
      >({
        url: `/reports/income-statement?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
