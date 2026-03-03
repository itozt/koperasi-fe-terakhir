/**
 * useCreateJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { CreateGLJournalVoucherRequest, GLJournalVoucher } from './types';

export function useCreateJournalVoucher(): UseMutationResult<
  GLJournalVoucher,
  Error,
  CreateGLJournalVoucherRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateGLJournalVoucherRequest) => {
      return api.generalLedger.post<
        GLJournalVoucher,
        CreateGLJournalVoucherRequest
      >('/gl-journal-vouchers', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
