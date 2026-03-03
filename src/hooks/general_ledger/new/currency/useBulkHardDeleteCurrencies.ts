/**
 * useBulkHardDeleteCurrencies
 * Mutation hook for permanently deleting multiple currencies at once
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
 * Hard delete multiple currencies in a single request (permanent deletion)
 */
export function useBulkHardDeleteCurrencies(): UseMutationResult<
  void,
  Error,
  BulkActionCurrencyRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionCurrencyRequest) => {
      return api.generalLedger.delete<void>('/currency/bulk/hard', {
        data,
      });
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.removeQueries({ queryKey: currencyKeys.detail(id) });
      });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
