/**
 * useBulkCreateAccountTypes
 * Mutation hook for creating multiple account types at once
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';
import type { AccountType, BulkCreateAccountTypeRequest } from './types';

/**
 * Create multiple account types in a single request
 * Automatically invalidates the account types cache on success
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useBulkCreateAccountTypes();
 *
 * const handleBulkCreate = () => {
 *   mutate({
 *     items: [
 *       {
 *         id: 'INTANG_ASSET',
 *         name_id: 'Aset Tidak Berwujud',
 *         report_type: 'BALANCE_SHEET',
 *         normal_balance: 'DEBIT',
 *         allow_multicurrency: false,
 *         subledger_requirement: 'NONE',
 *         is_cash_bank: false,
 *         is_closed_at_year_end: false
 *       },
 *       // ... more items
 *     ]
 *   });
 * };
 * ```
 */
export function useBulkCreateAccountTypes(): UseMutationResult<
  AccountType[],
  Error,
  BulkCreateAccountTypeRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkCreateAccountTypeRequest) => {
      return api.generalLedger.post<
        AccountType[],
        BulkCreateAccountTypeRequest
      >('/accounttype/bulk', data);
    },
    onSuccess: () => {
      // Invalidate all queries to refetch with new data
      queryClient.invalidateQueries({ queryKey: accountTypeKeys.all });
    },
  });
}
