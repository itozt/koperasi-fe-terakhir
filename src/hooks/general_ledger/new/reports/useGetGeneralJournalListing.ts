import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import type {
  GeneralJournalListingParams,
  GeneralJournalListingResponse,
} from './types';

export function useGetGeneralJournalListing(
  params: GeneralJournalListingParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<GeneralJournalListingResponse>, Error> {
  return useQuery({
    queryKey: ['general-journal-listing', params], // Using inline key for simplicity as reportKeys might not have this exact structure
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('start_date', params.start_date);
      queryString.append('end_date', params.end_date);

      if (params.currency_code)
        queryString.append('currency_code', params.currency_code);
      if (params.status && params.status !== 'all')
        queryString.append('status', params.status);

      const response = await api.generalLedger.raw<
        ApiResponse<GeneralJournalListingResponse>
      >({
        url: `/reports/general-ledger/manual-journals?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!params.start_date && !!params.end_date,
    staleTime: 5 * 60 * 1000,
  });
}
