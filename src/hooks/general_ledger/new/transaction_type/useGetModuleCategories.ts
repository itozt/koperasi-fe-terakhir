/**
 * useGetModuleCategories
 * Query hook for fetching distinct list of module categories
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionTypeKeys } from './query-keys';
import type { ModuleCategory } from './types';

/**
 * Fetch distinct list of module categories used in transaction types
 * Useful for filter dropdowns
 *
 * @returns TanStack Query result with array of module categories
 *
 * @example
 * ```tsx
 * const { data: categories } = useGetModuleCategories();
 *
 * return (
 *   <select>
 *     {categories?.map(category => (
 *       <option key={category} value={category}>
 *         {category}
 *       </option>
 *     ))}
 *   </select>
 * );
 * ```
 */
export function useGetModuleCategories(): UseQueryResult<
  ModuleCategory[],
  Error
> {
  return useQuery({
    queryKey: transactionTypeKeys.categories(),
    queryFn: async () => {
      return api.generalLedger.get<ModuleCategory[]>(
        '/transactiontype/categories',
      );
    },
    staleTime: 60 * 60 * 1000, // 1 hour (categories change extremely rarely)
  });
}
