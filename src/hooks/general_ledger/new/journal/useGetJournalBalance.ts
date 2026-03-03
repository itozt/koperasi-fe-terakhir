/**
 * useGetJournalBalance
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { JournalBalanceSummary } from './types';

export function useGetJournalBalance(
  id: number,
  options?: { enabled?: boolean },
): UseQueryResult<JournalBalanceSummary, Error> {
  return useQuery({
    queryKey: journalVoucherKeys.balance(id),
    queryFn: async () => {
      return api.generalLedger.get<JournalBalanceSummary>(
        `/gl-journal-vouchers/${id}/balance`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 0, // Always fetch fresh balance
  });
}
