import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import {
  AccountJournalDetailParams,
  AccountJournalDetailResponse,
} from './types';

export const useGetAccountJournalDetail = (
  params: AccountJournalDetailParams,
) => {
  return useQuery<ApiResponse<AccountJournalDetailResponse>>({
    queryKey: ['account-journal-detail', params],
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.account_ids && params.account_ids.length > 0) {
        params.account_ids.forEach(id =>
          queryString.append('account_ids', id.toString()),
        );
      }
      if (params.subsidiary_id) {
        queryString.append('subsidiary_id', params.subsidiary_id.toString());
      }
      if (params.department_id) {
        queryString.append('department_id', params.department_id.toString());
      }
      if (params.include_zero_balance !== undefined) {
        queryString.append(
          'include_zero_balance',
          params.include_zero_balance.toString(),
        );
      }

      const response = await api.generalLedger.raw<
        ApiResponse<AccountJournalDetailResponse>
      >({
        url: `/reports/general-ledger/account-journal-detail?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: !!params.start_date && !!params.end_date,
  });
};
