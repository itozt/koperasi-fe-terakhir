/**
 * useGetJournalsByTransactionType
 * Query hook for fetching journals associated with a specific transaction type
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionTypeKeys } from './query-keys';

// Placeholder type for Journal Info
// Based on backend contract - reuse from account_type if available
export interface GLJournalVoucherInfo {
  id: number;
  transaction_number: string;
  transaction_type_id: string;
  trans_date: string; // ISO Date string
  description?: string;
  status: string;
  total_amount: number; // Decimal comes as number/string from JSON
  // Add other fields as needed based on backend contract
}

/**
 * Fetch the 50 most recent journal vouchers for a specific transaction type
 *
 * @param id - Transaction Type ID (e.g., "JV", "SI")
 * @returns List of Journal Vouchers (max 50)
 *
 * @example
 * ```tsx
 * const { data: journals } = useGetJournalsByTransactionType('JV');
 * ```
 */
export function useGetJournalsByTransactionType(
  id: string,
  options?: { enabled?: boolean },
): UseQueryResult<GLJournalVoucherInfo[], Error> {
  return useQuery({
    queryKey: transactionTypeKeys.journals(id),
    queryFn: async () => {
      return api.generalLedger.get<GLJournalVoucherInfo[]>(
        `/transactiontype/${id}/journal`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes (journals change frequently)
  });
}
