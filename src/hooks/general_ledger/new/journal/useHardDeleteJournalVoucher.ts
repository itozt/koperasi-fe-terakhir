/**
 * useHardDeleteJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';

export function useHardDeleteJournalVoucher(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(`/gl-journal-vouchers/hard/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: journalVoucherKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
