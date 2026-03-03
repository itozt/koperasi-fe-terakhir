import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { UpdateCounterRequest } from './types';

export function useUpdateTransactionNumberingCounter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateCounterRequest;
    }) => {
      return api.generalLedger.patch<void, UpdateCounterRequest>(
        `/transaction-numberings/${id}/counters`,
        data,
      );
    },
    onSuccess: (_, { id }) => {
      // Invalidate specific detail and counters
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.detail(id),
      });
      // Invalidate counters (partial match on ID)
      queryClient.invalidateQueries({
        queryKey: ['transaction-numberings', 'counters', id],
      });
    },
  });
}
