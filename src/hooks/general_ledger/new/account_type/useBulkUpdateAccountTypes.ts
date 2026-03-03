/**
 * useBulkUpdateAccountTypes
 * Mutation hook for updating multiple account types at once
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { AccountType, BulkUpdateAccountTypeRequest } from './types';

/**
 * Update multiple account types in a single request
 * Automatically invalidates the account types cache on success
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useBulkUpdateAccountTypes();
 *
 * const handleBulkUpdate = () => {
 *   mutate({
 *     items: [
 *       {
 *         id: 'INTANG_ASSET',
 *         data: {
 *           name_id: 'Aset Tak Berwujud (Revised)',
 *           allow_multicurrency: true
 *         }
 *       },
 *       {
 *         id: 'LONG_TERM_INV',
 *         data: {
 *           is_closed_at_year_end: true
 *         }
 *       }
 *     ]
 *   });
 * };
 * ```
 */
export function useBulkUpdateAccountTypes(): UseMutationResult<
  AccountType[],
  Error,
  BulkUpdateAccountTypeRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkUpdateAccountTypeRequest) => {
      return api.generalLedger.put<AccountType[], BulkUpdateAccountTypeRequest>(
        '/accounttype/bulk',
        data,
      );
    },
    onSuccess: () => {
      // Invalidate all queries to refetch with updated data
      queryClient.invalidateQueries({ queryKey: accountTypeKeys.all });
    },
  });
}
