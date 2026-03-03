/**
 * useDeleteAccountType
 * Mutation hook for deleting an account type (hard delete)
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';

/**
 * Delete an account type (hard delete - no soft delete available)
 * Automatically invalidates the account types cache on success
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useDeleteAccountType();
 *
 * const handleDelete = (id: string) => {
 *   if (confirm('Are you sure you want to delete this account type?')) {
 *     mutate(id, {
 *       onSuccess: () => {
 *         console.log('Deleted successfully');
 *       }
 *     });
 *   }
 * };
 * ```
 */
export function useDeleteAccountType(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return api.generalLedger.delete<void>(`/accounttype/${id}`);
    },
    onSuccess: (_, id) => {
      // Remove specific detail query from cache
      queryClient.removeQueries({ queryKey: accountTypeKeys.detail(id) });
      // Invalidate all list queries
      queryClient.invalidateQueries({ queryKey: accountTypeKeys.all });
    },
  });
}
