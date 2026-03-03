/**
 * useBulkUpdateJournalVouchers
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type {
  BulkUpdateGLJournalVoucherRequest,
  GLJournalVoucher,
} from './types';

export function useBulkUpdateJournalVouchers(): UseMutationResult<
  GLJournalVoucher[],
  Error,
  BulkUpdateGLJournalVoucherRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkUpdateGLJournalVoucherRequest) => {
      return api.generalLedger.put<
        GLJournalVoucher[],
        BulkUpdateGLJournalVoucherRequest
      >('/gl-journal-vouchers/bulk', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
