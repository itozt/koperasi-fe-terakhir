/**
 * useBulkCreateCurrencies
 * Mutation hook for creating multiple currencies at once
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { BulkCreateCurrencyRequest, Currency } from './types';

/**
 * Create multiple currencies in a single request
 */
export function useBulkCreateCurrencies(): UseMutationResult<
  Currency[],
  Error,
  BulkCreateCurrencyRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkCreateCurrencyRequest) => {
      return api.generalLedger.post<Currency[], BulkCreateCurrencyRequest>(
        '/currency/bulk',
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
