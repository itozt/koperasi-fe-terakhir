/**
 * useHardDeleteCurrency
 * Mutation hook for permanently deleting a currency
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';

/**
 * Hard delete a currency (permanent deletion)
 */
export function useHardDeleteCurrency(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(`/currency/hard/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: currencyKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
