/**
 * useUpdateAccountType
 * Mutation hook for updating an existing account type
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { AccountType, UpdateAccountTypeRequest } from './types';

interface UpdateAccountTypeVariables {
  id: string;
  data: UpdateAccountTypeRequest;
}

/**
 * Update an existing account type
 * Automatically invalidates the account types cache on success
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useUpdateAccountType();
 *
 * const handleUpdate = () => {
 *   mutate({
 *     id: 'PREPAID_EXP',
 *     data: {
 *       name_id: 'Beban Dibayar Dimuka (Updated)',
 *       allow_multicurrency: true
 *     }
 *   }, {
 *     onSuccess: (data) => {
 *       console.log('Updated:', data);
 *     }
 *   });
 * };
 * ```
 */
export function useUpdateAccountType(): UseMutationResult<
  AccountType,
  Error,
  UpdateAccountTypeVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateAccountTypeVariables) => {
      return api.generalLedger.put<AccountType, UpdateAccountTypeRequest>(
        `/accounttype/${id}`,
        data,
      );
    },
    onSuccess: (_, variables) => {
      // Invalidate specific detail query
      queryClient.invalidateQueries({
        queryKey: accountTypeKeys.detail(variables.id),
      });
      // Invalidate all list queries
      queryClient.invalidateQueries({ queryKey: accountTypeKeys.all });
    },
  });
}
