import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { TransactionNumbering } from './types';

export function useGetTransactionNumberingById(
  id: number,
  options?: { enabled?: boolean },
): UseQueryResult<TransactionNumbering, Error> {
  return useQuery({
    queryKey: transactionNumberingKeys.detail(id),
    queryFn: async () => {
      return api.generalLedger.get<TransactionNumbering>(
        `/transaction-numberings/${id}`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000,
  });
}
