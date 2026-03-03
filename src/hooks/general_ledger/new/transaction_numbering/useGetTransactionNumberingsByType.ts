import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { TransactionNumbering } from './types';

export function useGetTransactionNumberingsByType(
  transactionTypeId: string,
  options?: { enabled?: boolean; include_deleted?: boolean },
): UseQueryResult<TransactionNumbering[], Error> {
  return useQuery({
    queryKey: [
      ...transactionNumberingKeys.byType(transactionTypeId),
      options?.include_deleted,
    ],
    queryFn: async () => {
      const queryString = options?.include_deleted
        ? '?include_deleted=true'
        : '';
      return api.generalLedger.get<TransactionNumbering[]>(
        `/transaction-numberings/by-transaction-type/${transactionTypeId}${queryString}`,
      );
    },
    enabled: options?.enabled ?? !!transactionTypeId,
    staleTime: 10 * 60 * 1000,
  });
}
