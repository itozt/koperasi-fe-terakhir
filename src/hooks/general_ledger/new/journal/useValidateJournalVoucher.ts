/**
 * useValidateJournalVoucher
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type { JournalValidationResult } from './types';

export function useValidateJournalVoucher(): UseMutationResult<
  JournalValidationResult,
  Error,
  number
> {
  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.post<JournalValidationResult>(
        `/gl-journal-vouchers/${id}/validate`,
        {},
      );
    },
  });
}
