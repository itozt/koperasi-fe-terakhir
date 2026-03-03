import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type {
  IncomeStatementStandardParams,
  IncomeStatementStandardResponse,
} from './types';

export function useGetIncomeStatementStandard(
  params: IncomeStatementStandardParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<IncomeStatementStandardResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.incomeStatementStandard(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.branch_id) {
        queryString.append('branch_id', params.branch_id.toString());
      }

      const response = await api.generalLedger.raw<
        ApiResponse<IncomeStatementStandardResponse>
      >({
        url: `/reports/financial-statements/income-statement-standard?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
