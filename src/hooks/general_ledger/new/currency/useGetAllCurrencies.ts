/**
 * useGetAllCurrencies
 * Query hook for fetching all currencies with pagination and filtering
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { currencyKeys } from './query-keys';
import type { Currency, CurrencyQueryParams } from './types';

/**
 * Fetch all currencies with pagination
 */
export function useGetAllCurrencies(
  params?: CurrencyQueryParams,
): UseQueryResult<PaginatedResponse<Currency>, Error> {
  return useQuery({
    queryKey: currencyKeys.list(params),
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
      if (params?.is_active !== undefined)
        queryString.append('is_active', params.is_active.toString());
      if (params?.is_base !== undefined)
        queryString.append('is_base', params.is_base.toString());

      const url = `/currency${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.raw<PaginatedResponse<Currency>>(
        {
          url,
          method: 'GET',
        },
      );

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
