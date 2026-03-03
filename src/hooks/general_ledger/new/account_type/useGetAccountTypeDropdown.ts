/**
 * useGetAccountTypeDropdown
 * Query hook for fetching account types for dropdown selection
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { AccountTypeDropdown } from './types';

/**
 * Fetch account types for dropdown selection
 * Returns minimal data (id and name_id only)
 *
 * @returns TanStack Query result with dropdown items
 *
 * @example
 * ```tsx
 * const { data: accountTypes } = useGetAccountTypeDropdown();
 *
 * return (
 *   <select>
 *     {accountTypes?.map(type => (
 *       <option key={type.id} value={type.id}>
 *         {type.name_id}
 *       </option>
 *     ))}
 *   </select>
 * );
 * ```
 */
export function useGetAccountTypeDropdown(): UseQueryResult<
  AccountTypeDropdown[],
  Error
> {
  return useQuery({
    queryKey: accountTypeKeys.dropdown(),
    queryFn: async () => {
      return api.generalLedger.get<AccountTypeDropdown[]>(
        '/accounttype/dropdown',
      );
    },
    staleTime: 15 * 60 * 1000, // 15 minutes (dropdown data is very stable)
  });
}
