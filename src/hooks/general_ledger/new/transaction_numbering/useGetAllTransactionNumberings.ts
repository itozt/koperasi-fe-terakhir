import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse, PaginatedResponse } from '@/helpers/utils/api/core';

import { transactionNumberingKeys } from './query-keys';
import type {
  TransactionNumbering,
  TransactionNumberingQueryParams,
} from './types';

interface RawTransactionNumberingResponse extends ApiResponse<
  TransactionNumbering[]
> {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export function useGetAllTransactionNumberings(
  params?: TransactionNumberingQueryParams,
): UseQueryResult<PaginatedResponse<TransactionNumbering>, Error> {
  return useQuery({
    queryKey: transactionNumberingKeys.list(params),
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
      if (params?.only_suspended !== undefined)
        queryString.append('only_suspended', params.only_suspended.toString());
      if (params?.only_active !== undefined)
        queryString.append('only_active', params.only_active.toString());

      const url = `/transaction-numberings${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response =
        await api.generalLedger.raw<RawTransactionNumberingResponse>({
          url,
          method: 'GET',
        });

      const res = response.data;

      return {
        data: res.data,
        meta: {
          page: res.page,
          per_page: res.per_page,
          total: res.total,
          total_pages: res.total_pages,
        },
      };
    },
    staleTime: 5 * 60 * 1000,
  });
}
