import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { CashFlowDirectParams, CashFlowDirectResponse } from './types';

export function useGetCashFlowDirect(
  params: CashFlowDirectParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<CashFlowDirectResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.cashFlowDirect(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.branch_id) {
        queryString.append('branch_id', params.branch_id.toString());
      }

      const response = await api.generalLedger.raw<
        ApiResponse<CashFlowDirectResponse>
      >({
        url: `/reports/financial-statements/cash-flow-direct?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
