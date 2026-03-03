import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type {
  CreateTransactionNumberingRequest,
  TransactionNumbering,
} from './types';

export function useCreateTransactionNumbering(): UseMutationResult<
  TransactionNumbering,
  Error,
  CreateTransactionNumberingRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTransactionNumberingRequest) => {
      return api.generalLedger.post<
        TransactionNumbering,
        CreateTransactionNumberingRequest
      >('/transaction-numberings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
