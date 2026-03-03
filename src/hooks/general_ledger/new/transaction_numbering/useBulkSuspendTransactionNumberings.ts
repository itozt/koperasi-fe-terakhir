import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { BulkActionTransactionNumberingRequest } from './types';

export function useBulkSuspendTransactionNumberings(): UseMutationResult<
  void,
  Error,
  BulkActionTransactionNumberingRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionTransactionNumberingRequest) => {
      return api.generalLedger.post<void>(
        '/transaction-numberings/bulk/suspend',
        data,
      );
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.invalidateQueries({
          queryKey: transactionNumberingKeys.detail(id),
        });
      });
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
