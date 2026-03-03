import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { closingBalanceKeys } from './query-keys';
import { BulkUpdateClosingBalancePayload, ClosingBalance } from './types';

export const useBulkUpdateClosingBalance = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ClosingBalance[],
    AxiosError<ApiResponse<null>>,
    BulkUpdateClosingBalancePayload
  >({
    mutationFn: async payload => {
      const response = await api.generalLedger.put<ClosingBalance[]>(
        '/closing-balances/bulk',
        payload,
      );
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: closingBalanceKeys.lists(),
      });
    },
    onError: error => {
      toast.error(
        error.response?.data?.message || 'Failed to update closing balances',
      );
    },
  });
};
