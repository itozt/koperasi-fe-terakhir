import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { BulkActionTransactionNumberingRequest } from './types';

export function useBulkHardDeleteTransactionNumberings(): UseMutationResult<
  void,
  Error,
  BulkActionTransactionNumberingRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionTransactionNumberingRequest) => {
      return api.generalLedger.delete<void>(
        '/transaction-numberings/bulk/hard',
        { data },
      );
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.removeQueries({
          queryKey: transactionNumberingKeys.detail(id),
        });
      });
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
