/**
 * useRestoreJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';

export function useRestoreJournalVoucher(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.put<void>(
        `/gl-journal-vouchers/restore/${id}`,
        {},
      );
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: journalVoucherKeys.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
