import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type { GLSummaryParams, GLSummaryResponse } from './types';

export function useGetGeneralLedgerSummary(
  params: GLSummaryParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<GLSummaryResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.glSummary(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.account_id)
        queryString.append('account_id', params.account_id.toString());
      if (params.department_id)
        queryString.append('department_id', params.department_id.toString());
      if (params.project_id)
        queryString.append('project_id', params.project_id.toString());
      if (params.page) queryString.append('page', params.page.toString());
      if (params.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params.include_zero_balance !== undefined)
        queryString.append(
          'include_zero_balance',
          params.include_zero_balance.toString(),
        );
      if (params.include_child_accounts !== undefined)
        queryString.append(
          'include_child_accounts',
          params.include_child_accounts.toString(),
        );

      const response = await api.generalLedger.raw<
        ApiResponse<GLSummaryResponse>
      >({
        url: `/reports/general-ledger/summary?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
