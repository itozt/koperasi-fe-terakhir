/**
 * useSoftDeleteCurrency
 * Mutation hook for soft deleting a currency
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';

/**
 * Soft delete a currency (mark as deleted)
 */
export function useSoftDeleteCurrency(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(`/currency/soft/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: currencyKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
