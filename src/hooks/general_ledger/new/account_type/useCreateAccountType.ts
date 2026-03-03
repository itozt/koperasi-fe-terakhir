/**
 * useCreateAccountType
 * Mutation hook for creating a new account type
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { AccountType, CreateAccountTypeRequest } from './types';

/**
 * Create a new account type
 * Automatically invalidates the account types list cache on success
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useCreateAccountType();
 *
 * const handleCreate = () => {
 *   mutate({
 *     id: 'PREPAID_EXP',
 *     name_id: 'Beban Dibayar Dimuka',
 *     report_type: 'BALANCE_SHEET',
 *     normal_balance: 'DEBIT',
 *     allow_multicurrency: false,
 *     subledger_requirement: 'NONE',
 *     is_cash_bank: false,
 *     is_closed_at_year_end: false
 *   }, {
 *     onSuccess: (data) => {
 *       console.log('Created:', data);
 *     }
 *   });
 * };
 * ```
 */
export function useCreateAccountType(): UseMutationResult<
  AccountType,
  Error,
  CreateAccountTypeRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAccountTypeRequest) => {
      return api.generalLedger.post<AccountType, CreateAccountTypeRequest>(
        '/accounttype',
        data,
      );
    },
    onSuccess: () => {
      // Invalidate all list queries to refetch with new data
      queryClient.invalidateQueries({ queryKey: accountTypeKeys.all });
    },
  });
}
