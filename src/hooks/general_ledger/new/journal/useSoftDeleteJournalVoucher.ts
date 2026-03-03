/**
 * useSoftDeleteJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';

export function useSoftDeleteJournalVoucher(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(`/gl-journal-vouchers/soft/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: journalVoucherKeys.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
