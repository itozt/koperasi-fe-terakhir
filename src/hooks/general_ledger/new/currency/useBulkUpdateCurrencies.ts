/**
 * useBulkUpdateCurrencies
 * Mutation hook for updating multiple currencies at once
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { BulkUpdateCurrencyRequest, Currency } from './types';

/**
 * Update multiple currencies in a single request
 */
export function useBulkUpdateCurrencies(): UseMutationResult<
  Currency[],
  Error,
  BulkUpdateCurrencyRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkUpdateCurrencyRequest) => {
      return api.generalLedger.put<Currency[], BulkUpdateCurrencyRequest>(
        '/currency/bulk',
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
