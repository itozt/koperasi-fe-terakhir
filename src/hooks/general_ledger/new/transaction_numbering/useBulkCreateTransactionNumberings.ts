import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type {
  BulkCreateTransactionNumberingRequest,
  TransactionNumbering,
} from './types';

export function useBulkCreateTransactionNumberings(): UseMutationResult<
  TransactionNumbering[],
  Error,
  BulkCreateTransactionNumberingRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkCreateTransactionNumberingRequest) => {
      return api.generalLedger.post<
        TransactionNumbering[],
        BulkCreateTransactionNumberingRequest
      >('/transaction-numberings/bulk', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
