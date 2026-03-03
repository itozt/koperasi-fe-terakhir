/**
 * useBulkCreateJournalVouchers
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type {
  BulkCreateGLJournalVoucherRequest,
  GLJournalVoucher,
} from './types';

export function useBulkCreateJournalVouchers(): UseMutationResult<
  GLJournalVoucher[],
  Error,
  BulkCreateGLJournalVoucherRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkCreateGLJournalVoucherRequest) => {
      return api.generalLedger.post<
        GLJournalVoucher[],
        BulkCreateGLJournalVoucherRequest
      >('/gl-journal-vouchers/bulk', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
