/**
 * useGetJournalVoucherDropdown
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { journalVoucherKeys } from './query-keys';
import type { GLJournalVoucherDropdown } from './types';

export function useGetJournalVoucherDropdown(params?: {
  search?: string;
  status?: string;
}): UseQueryResult<GLJournalVoucherDropdown[], Error> {
  return useQuery({
    queryKey: journalVoucherKeys.dropdown(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.search) queryString.append('search', params.search);
      if (params?.status) queryString.append('status', params.status);

      const url = `/gl-journal-vouchers/dropdown${queryString.toString() ? `?${queryString.toString()}` : ''}`;
      return api.generalLedger.get<GLJournalVoucherDropdown[]>(url);
    },
    staleTime: 15 * 60 * 1000,
  });
}
