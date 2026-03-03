import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';

export function useSoftDeleteTransactionNumbering(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(
        `/transaction-numberings/soft/${id}`,
      );
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.all,
      });
    },
  });
}
