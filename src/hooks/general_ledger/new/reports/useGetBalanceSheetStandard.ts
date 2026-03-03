import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type {
  BalanceSheetStandardParams,
  BalanceSheetStandardResponse,
} from './types';

export function useGetBalanceSheetStandard(
  params: BalanceSheetStandardParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<BalanceSheetStandardResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.balanceSheetStandard(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('as_of_date', params.as_of_date);

      if (params.branch_id) {
        queryString.append('branch_id', params.branch_id.toString());
      }

      const response = await api.generalLedger.raw<
        ApiResponse<BalanceSheetStandardResponse>
      >({
        url: `/reports/financial-statements/balance-sheet-standard?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.as_of_date,
    staleTime: 5 * 60 * 1000,
  });
}
