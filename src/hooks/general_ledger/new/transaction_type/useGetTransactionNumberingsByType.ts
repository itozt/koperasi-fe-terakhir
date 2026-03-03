/**
 * useGetTransactionNumberingsByType
 * Query hook for fetching transaction numbering formats for a specific transaction type
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionTypeKeys } from './query-keys';

// Based on actual API response
export interface TransactionNumberingDetail {
  id: number;
  transaction_numbering_id: number;
  sequence: number;
  component_type: 'STATIC_TEXT' | 'YEAR' | 'MONTH' | 'COUNTER' | 'ROMAN_MONTH';
  static_value: string | null;
}

export interface TransactionNumberingInfo {
  id: number;
  created_at: string;
  created_by: string;
  created_host: string;
  updated_at: string;
  updated_by: string;
  updated_host: string;
  is_deleted: boolean;
  name: string;
  transaction_type_id: string;
  auto_number_type: string;
  counter_digit: number;
  is_suspended: boolean;
  opt_lock: number;
  transaction_type: {
    id: string;
    name: string;
    module_category: string;
    is_active: boolean;
  };
  details: TransactionNumberingDetail[];
}

/**
 * Fetch all transaction numbering formats for a specific transaction type
 *
 * @param id - Transaction Type ID (e.g., "JV", "SI")
 * @returns List of Transaction Numbering formats
 *
 * @example
 * ```tsx
 * const { data: numberings } = useGetTransactionNumberingsByType('JV');
 * ```
 */
export function useGetTransactionNumberingsByType(
  id: string,
  options?: { enabled?: boolean },
): UseQueryResult<TransactionNumberingInfo[], Error> {
  return useQuery({
    queryKey: transactionTypeKeys.transactionNumberings(id),
    queryFn: async () => {
      return api.generalLedger.get<TransactionNumberingInfo[]>(
        `/transactiontype/${id}/transaction_numbering`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}
