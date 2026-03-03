/**
 * useGetJournalsByAccountType
 * Query hook for fetching journals associated with an Account Type
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';

// Placeholder type for Journal Info until fully defined in Journal module
// Based on return type contracts.GLJournalVoucherInfo from backend
export interface GLJournalVoucherInfo {
  id: number;
  transaction_number: string;
  trans_date: string; // ISO Date string
  description?: string;
  status: string;
  total_amount: number; // Decimal comes as number/string from JSON
  // Add other fields as needed based on backend contract
}

/**
 * Fetch journals associated with a specific Account Type
 * Typically returns the latest 50 journals
 *
 * @param id - Account Type ID (e.g., "CASH_BANK")
 * @returns List of Journal Vouchers
 */
export function useGetJournalsByAccountType(
  id: string,
  options?: { enabled?: boolean },
): UseQueryResult<GLJournalVoucherInfo[], Error> {
  return useQuery({
    queryKey: accountTypeKeys.journals(id),
    queryFn: async () => {
      return api.generalLedger.get<GLJournalVoucherInfo[]>(
        `/accounttype/${id}/journal`,
      );
    },
    enabled: options?.enabled ?? !!id,
  });
}
