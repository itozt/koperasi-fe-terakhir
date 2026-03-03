/**
 * useBulkDeleteAccountTypes
 * Mutation hook for deleting multiple account types at once
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { BulkDeleteAccountTypeRequest } from './types';

/**
 * Delete multiple account types in a single request (hard delete)
 * Automatically invalidates the account types cache on success
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useBulkDeleteAccountTypes();
 *
 * const handleBulkDelete = (ids: string[]) => {
 *   if (confirm(`Delete ${ids.length} account types?`)) {
 *     mutate({ ids }, {
 *       onSuccess: () => {
 *         console.log('Deleted successfully');
 *       }
 *     });
 *   }
 * };
 * ```
 */
export function useBulkDeleteAccountTypes(): UseMutationResult<
  void,
  Error,
  BulkDeleteAccountTypeRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkDeleteAccountTypeRequest) => {
      return api.generalLedger.delete<void>('/accounttype/bulk', {
        data,
      });
    },
    onSuccess: (_, variables) => {
      // Remove specific detail queries from cache
      variables.ids.forEach(id => {
        queryClient.removeQueries({ queryKey: accountTypeKeys.detail(id) });
      });
      // Invalidate all list queries
      queryClient.invalidateQueries({ queryKey: accountTypeKeys.all });
    },
  });
}
