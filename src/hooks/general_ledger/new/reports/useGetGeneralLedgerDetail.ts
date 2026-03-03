import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { GLDetailParams, GLDetailResponse } from './types';

export function useGetGeneralLedgerDetail(
  params: GLDetailParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<GLDetailResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.glDetail(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      if (params.account_id)
        queryString.append('account_id', params.account_id.toString());

      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.department_id)
        queryString.append('department_id', params.department_id.toString());
      if (params.project_id)
        queryString.append('project_id', params.project_id.toString());
      if (params.include_zero_balance)
        queryString.append(
          'include_zero_balance',
          params.include_zero_balance.toString(),
        );

      const response = await api.generalLedger.raw<
        ApiResponse<GLDetailResponse>
      >({
        url: `/reports/general-ledger/detail?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
