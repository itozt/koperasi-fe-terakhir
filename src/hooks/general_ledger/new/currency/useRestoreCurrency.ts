/**
 * useRestoreCurrency
 * Mutation hook for restoring a soft-deleted currency
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';

/**
 * Restore a soft-deleted currency
 */
export function useRestoreCurrency(): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.put<void>(`/currency/restore/${id}`, {});
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: currencyKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: currencyKeys.all });
    },
  });
}
