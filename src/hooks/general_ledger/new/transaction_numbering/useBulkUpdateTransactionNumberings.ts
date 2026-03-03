import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type {
  BulkUpdateTransactionNumberingRequest,
  TransactionNumbering,
} from './types';

export function useBulkUpdateTransactionNumberings(): UseMutationResult<
  TransactionNumbering[],
  Error,
  BulkUpdateTransactionNumberingRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkUpdateTransactionNumberingRequest) => {
      return api.generalLedger.put<
        TransactionNumbering[],
        BulkUpdateTransactionNumberingRequest
      >('/transaction-numberings/bulk', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
