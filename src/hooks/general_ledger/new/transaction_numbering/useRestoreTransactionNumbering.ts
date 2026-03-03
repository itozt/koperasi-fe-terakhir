import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';

export function useRestoreTransactionNumbering(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.put<void>(
        `/transaction-numberings/restore/${id}`,
        {},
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
