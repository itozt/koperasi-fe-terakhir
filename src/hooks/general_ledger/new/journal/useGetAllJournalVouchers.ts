/**
 * useGetAllJournalVouchers
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucher, GLJournalVoucherQueryParams } from './types';

export function useGetAllJournalVouchers(
  params?: GLJournalVoucherQueryParams,
): UseQueryResult<PaginatedResponse<GLJournalVoucher>, Error> {
  return useQuery({
    queryKey: journalVoucherKeys.list(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.sort_by) queryString.append('sort_by', params.sort_by);
      if (params?.sort_order)
        queryString.append('sort_order', params.sort_order);
      if (params?.search) queryString.append('search', params.search);
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());
      if (params?.status) queryString.append('status', params.status);
      if (params?.trans_date_from)
        queryString.append('trans_date_from', params.trans_date_from);
      if (params?.trans_date_to)
        queryString.append('trans_date_to', params.trans_date_to);

      const url = `/gl-journal-vouchers${queryString.toString() ? `?${queryString.toString()}` : ''}`;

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
