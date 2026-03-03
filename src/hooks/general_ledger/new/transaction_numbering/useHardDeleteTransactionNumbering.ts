import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';

export function useHardDeleteTransactionNumbering(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(
        `/transaction-numberings/hard/${id}`,
      );
    },
    onSuccess: (_, id) => {
      queryClient.removeQueries({
        queryKey: transactionNumberingKeys.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
