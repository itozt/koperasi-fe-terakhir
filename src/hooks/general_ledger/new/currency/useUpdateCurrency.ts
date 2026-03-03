/**
 * useUpdateCurrency
 * Mutation hook for updating an existing currency
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { Currency, UpdateCurrencyRequest } from './types';

interface UpdateCurrencyVariables {
  id: number;
  data: UpdateCurrencyRequest;
}

/**
 * Update an existing currency
 */
export function useUpdateCurrency(): UseMutationResult<
  Currency,
  Error,
  UpdateCurrencyVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateCurrencyVariables) => {
      return api.generalLedger.put<Currency, UpdateCurrencyRequest>(
        `/currency/${id}`,
        data,
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: currencyKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
