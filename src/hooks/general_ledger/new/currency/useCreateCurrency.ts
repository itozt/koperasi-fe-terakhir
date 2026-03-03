/**
 * useCreateCurrency
 * Mutation hook for creating a new currency
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { CreateCurrencyRequest, Currency } from './types';

/**
 * Create a new currency
 */
export function useCreateCurrency(): UseMutationResult<
  Currency,
  Error,
  CreateCurrencyRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCurrencyRequest) => {
      return api.generalLedger.post<Currency, CreateCurrencyRequest>(
        '/currency',
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
