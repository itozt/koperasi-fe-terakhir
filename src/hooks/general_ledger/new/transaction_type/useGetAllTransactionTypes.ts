/**
 * useGetAllTransactionTypes
 * Query hook for fetching all transaction types with pagination and filtering
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { transactionTypeKeys } from './query-keys';
import type { TransactionType, TransactionTypeQueryParams } from './types';

/**
 * Fetch all transaction types with pagination
 *
 * @param params - Query parameters for filtering and pagination
 * @returns TanStack Query result with paginated transaction types
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useGetAllTransactionTypes({
 *   page: 1,
 *   per_page: 10,
 *   module_category: 'GENERAL_LEDGER'
 * });
 * ```
 */
export function useGetAllTransactionTypes(
  params?: TransactionTypeQueryParams,
): UseQueryResult<PaginatedResponse<TransactionType>, Error> {
  return useQuery({
    queryKey: transactionTypeKeys.list(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.sort_by) queryString.append('sort_by', params.sort_by);
      if (params?.sort_order)
        queryString.append('sort_order', params.sort_order);
      if (params?.search) queryString.append('search', params.search);
      if (params?.module_category)
        queryString.append('module_category', params.module_category);

      const url = `/transactiontype${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      // Use raw request to get full response including meta for pagination
      const response = await api.generalLedger.raw<
        PaginatedResponse<TransactionType>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes (master data changes very rarely)
  });
}
