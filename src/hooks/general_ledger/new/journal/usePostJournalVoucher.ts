/**
 * usePostJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucher } from './types';

export function usePostJournalVoucher(): UseMutationResult<
  GLJournalVoucher,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.post<GLJournalVoucher>(
        `/gl-journal-vouchers/${id}/post`,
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
