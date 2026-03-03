import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { reportKeys } from './query-keys';
import type {
  JournalTransactionReportParams,
  JournalTransactionReportResponse,
} from './types';

export function useGetJournalTransactions(
  params: JournalTransactionReportParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<JournalTransactionReportResponse>, Error> {
  return useQuery({
    queryKey: reportKeys.journalTransactions(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.account_ids?.length) {
        params.account_ids.forEach(id =>
          queryString.append('account_ids[]', id.toString()),
        );
      }
      if (params.transaction_types?.length) {
        params.transaction_types.forEach(type =>
          queryString.append('transaction_types[]', type),
        );
      }
      if (params.min_amount)
        queryString.append('min_amount', params.min_amount);
      if (params.max_amount)
        queryString.append('max_amount', params.max_amount);
      if (params.description)
        queryString.append('description', params.description);
      if (params.reference) queryString.append('reference', params.reference);
      if (params.status) queryString.append('status', params.status);
      if (params.page) queryString.append('page', params.page.toString());
      if (params.per_page)
        queryString.append('per_page', params.per_page.toString());

      const response = await api.generalLedger.raw<
        ApiResponse<JournalTransactionReportResponse>
      >({
        url: `/reports/general-ledger/transactions?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
