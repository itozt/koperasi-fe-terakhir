/**
 * useBulkRestoreCurrencies
 * Mutation hook for restoring multiple soft-deleted currencies at once
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { BulkActionCurrencyRequest } from './types';

/**
 * Restore multiple soft-deleted currencies in a single request
 */
export function useBulkRestoreCurrencies(): UseMutationResult<
  void,
  Error,
  BulkActionCurrencyRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionCurrencyRequest) => {
      return api.generalLedger.put<void>('/currency/bulk/restore', data);
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.invalidateQueries({ queryKey: currencyKeys.detail(id) });
      });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
