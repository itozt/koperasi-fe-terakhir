/**
 * useGetAllAccountTypes
 * Query hook for fetching all account types with pagination and filtering
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { accountTypeKeys } from './query-keys';
import type { AccountType, AccountTypeQueryParams } from './types';

/**
 * Fetch all account types with pagination
 *
 * @param params - Query parameters for filtering and pagination
 * @returns TanStack Query result with paginated account types
 *
 * @example
 * ```tsx
 * const { data, isLoading, error } = useGetAllAccountTypes({
 *   page: 1,
 *   per_page: 10,
 *   sort_by: 'id',
 *   sort_order: 'asc',
 *   search: 'cash'
 * });
 * ```
 */
export function useGetAllAccountTypes(
  params?: AccountTypeQueryParams,
): UseQueryResult<PaginatedResponse<AccountType>, Error> {
  return useQuery({
    queryKey: accountTypeKeys.list(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.sort_by) queryString.append('sort_by', params.sort_by);
      if (params?.sort_order)
        queryString.append('sort_order', params.sort_order);
      if (params?.search) queryString.append('search', params.search);

      const url = `/accounttype${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      // Use raw request to get full response including meta for pagination
      const response = await api.generalLedger.raw<
        PaginatedResponse<AccountType>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
