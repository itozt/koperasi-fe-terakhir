/**
 * useGetJournalVoucherById
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucher } from './types';

export function useGetJournalVoucherById(
  id: number,
  options?: { enabled?: boolean },
): UseQueryResult<GLJournalVoucher, Error> {
  return useQuery({
    queryKey: journalVoucherKeys.detail(id),
    queryFn: async () => {
      return api.generalLedger.get<GLJournalVoucher>(
        `/gl-journal-vouchers/${id}`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000,
  });
}
