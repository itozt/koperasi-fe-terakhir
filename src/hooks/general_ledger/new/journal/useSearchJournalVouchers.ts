/**
 * useSearchJournalVouchers
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucher, GLJournalVoucherQueryParams } from './types';

export function useSearchJournalVouchers(
  params?: GLJournalVoucherQueryParams,
): UseQueryResult<PaginatedResponse<GLJournalVoucher>, Error> {
  return useQuery({
    queryKey: journalVoucherKeys.search(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.search) queryString.append('search', params.search);

      const url = `/gl-journal-vouchers/search${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.raw<
        PaginatedResponse<GLJournalVoucher>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
