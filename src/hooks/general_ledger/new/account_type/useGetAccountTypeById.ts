/**
 * useGetAccountTypeById
 * Query hook for fetching a single account type by ID
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { AccountType } from './types';

/**
 * Fetch a single account type by ID
 *
 * @param id - Account type ID (e.g., "CASH_BANK", "REVENUE")
 * @param options - Additional query options
 * @returns TanStack Query result with account type data
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useGetAccountTypeById('CASH_BANK');
 * ```
 */
export function useGetAccountTypeById(
  id: string,
  options?: { enabled?: boolean; params?: { include_deleted?: boolean } },
): UseQueryResult<AccountType, Error> {
  return useQuery({
    queryKey: [...accountTypeKeys.detail(id), options?.params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (options?.params?.include_deleted) {
        queryParams.append('include_deleted', 'true');
      }
      const queryString = queryParams.toString()
        ? `?${queryParams.toString()}`
        : '';
      return api.generalLedger.get<AccountType>(
        `/accounttype/${id}${queryString}`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes (master data changes rarely)
  });
}
