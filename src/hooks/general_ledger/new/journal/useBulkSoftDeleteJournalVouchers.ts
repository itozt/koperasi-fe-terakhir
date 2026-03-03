/**
 * useBulkSoftDeleteJournalVouchers
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { BulkActionGLJournalVoucherRequest } from './types';

export function useBulkSoftDeleteJournalVouchers(): UseMutationResult<
  void,
  Error,
  BulkActionGLJournalVoucherRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionGLJournalVoucherRequest) => {
      return api.generalLedger.delete<void>('/gl-journal-vouchers/bulk/soft', {
        data,
      });
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.invalidateQueries({
          queryKey: journalVoucherKeys.detail(id),
        });
      });
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
