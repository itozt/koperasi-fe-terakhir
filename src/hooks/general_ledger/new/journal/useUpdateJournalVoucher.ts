/**
 * useUpdateJournalVoucher
 */

import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucher, UpdateGLJournalVoucherRequest } from './types';

interface UpdateJournalVoucherVariables {
  id: number;
  data: UpdateGLJournalVoucherRequest;
}

export function useUpdateJournalVoucher(): UseMutationResult<
  GLJournalVoucher,
  Error,
  UpdateJournalVoucherVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateJournalVoucherVariables) => {
      return api.generalLedger.put<
        GLJournalVoucher,
        UpdateGLJournalVoucherRequest
      >(`/gl-journal-vouchers/${id}`, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: journalVoucherKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    },
  });
}
