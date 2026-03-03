/**
 * useReverseJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucher, ReverseJournalRequest } from './types';

interface ReverseJournalVariables {
  id: number;
  data: ReverseJournalRequest;
}

export function useReverseJournalVoucher(): UseMutationResult<
  GLJournalVoucher,
  Error,
  ReverseJournalVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: ReverseJournalVariables) => {
      return api.generalLedger.post<GLJournalVoucher, ReverseJournalRequest>(
        `/gl-journal-vouchers/${id}/reverse`,
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
