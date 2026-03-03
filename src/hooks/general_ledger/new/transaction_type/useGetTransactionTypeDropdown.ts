/**
 * useGetTransactionTypeDropdown
 * Query hook for fetching transaction types for dropdown selection
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionTypeKeys } from './query-keys';
import type { TransactionTypeDropdown } from './types';

/**
 * Fetch transaction types for dropdown selection
 * Returns minimal data (id and name only)
 *
 * @param params - Optional search and limit parameters
 * @returns TanStack Query result with dropdown items
 *
 * @example
 * ```tsx
 * const { data: transactionTypes } = useGetTransactionTypeDropdown();
 *
 * return (
 *   <select>
 *     {transactionTypes?.map(type => (
 *       <option key={type.id} value={type.id}>
 *         {type.name}
 *       </option>
 *     ))}
 *   </select>
 * );
 * ```
 */
export function useGetTransactionTypeDropdown(params?: {
  search?: string;
  limit?: number;
}): UseQueryResult<TransactionTypeDropdown[], Error> {
  return useQuery({
    queryKey: [...transactionTypeKeys.dropdown(), params],
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.search) queryString.append('search', params.search);
      if (params?.limit) queryString.append('limit', params.limit.toString());

      const url = `/transactiontype/dropdown${queryString.toString() ? `?${queryString.toString()}` : ''}`;
      return api.generalLedger.get<TransactionTypeDropdown[]>(url);
    },
    staleTime: 30 * 60 * 1000, // 30 minutes (dropdown data is very stable)
  });
}
