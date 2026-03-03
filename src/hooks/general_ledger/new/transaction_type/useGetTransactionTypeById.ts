/**
 * useGetTransactionTypeById
 * Query hook for fetching a single transaction type by ID
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionTypeKeys } from './query-keys';
import type { TransactionType } from './types';

/**
 * Fetch a single transaction type by ID
 *
 * @param id - Transaction Type ID (e.g., "JV", "SI", "PI")
 * @param options - Additional query options
 * @returns TanStack Query result with transaction type data
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useGetTransactionTypeById('JV');
 * ```
 */
export function useGetTransactionTypeById(
  id: string,
  options?: { enabled?: boolean },
): UseQueryResult<TransactionType, Error> {
  return useQuery({
    queryKey: transactionTypeKeys.detail(id),
    queryFn: async () => {
      return api.generalLedger.get<TransactionType>(`/transactiontype/${id}`);
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 30 * 60 * 1000, // 30 minutes (master data changes very rarely)
  });
}
