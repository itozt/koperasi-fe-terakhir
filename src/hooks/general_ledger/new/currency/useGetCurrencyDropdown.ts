/**
 * useGetCurrencyDropdown
 * Query hook for fetching currencies for dropdown selection
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { CurrencyDropdown } from './types';

/**
 * Fetch currencies for dropdown selection
 */
export function useGetCurrencyDropdown(params?: {
  search?: string;
  is_active?: boolean;
  limit?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}): UseQueryResult<CurrencyDropdown[], Error> {
  return useQuery({
    queryKey: currencyKeys.dropdown(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.search) queryString.append('search', params.search);
      if (params?.is_active !== undefined)
        queryString.append('is_active', params.is_active.toString());
      if (params?.limit) queryString.append('limit', params.limit.toString());
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());

      const url = `/currency/dropdown${queryString.toString() ? `?${queryString.toString()}` : ''}`;
      return api.generalLedger.get<CurrencyDropdown[]>(url);
    },
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
}
