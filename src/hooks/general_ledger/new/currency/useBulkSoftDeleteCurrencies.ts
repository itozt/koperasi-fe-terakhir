/**
 * useBulkSoftDeleteCurrencies
 * Mutation hook for soft deleting multiple currencies at once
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
 * Soft delete multiple currencies in a single request
 */
export function useBulkSoftDeleteCurrencies(): UseMutationResult<
  void,
  Error,
  BulkActionCurrencyRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionCurrencyRequest) => {
      return api.generalLedger.delete<void>('/currency/bulk/soft', {
        data,
      });
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.invalidateQueries({ queryKey: currencyKeys.detail(id) });
      });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
