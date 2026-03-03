import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type {
  TransactionNumbering,
  UpdateTransactionNumberingRequest,
} from './types';

interface UpdateTransactionNumberingVariables {
  id: number;
  data: UpdateTransactionNumberingRequest;
}

export function useUpdateTransactionNumbering(): UseMutationResult<
  TransactionNumbering,
  Error,
  UpdateTransactionNumberingVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateTransactionNumberingVariables) => {
      return api.generalLedger.put<
        TransactionNumbering,
        UpdateTransactionNumberingRequest
      >(`/transaction-numberings/${id}`, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
