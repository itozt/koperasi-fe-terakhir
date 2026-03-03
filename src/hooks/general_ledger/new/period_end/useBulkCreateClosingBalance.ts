import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { closingBalanceKeys } from './query-keys';
import { BulkCreateClosingBalancePayload, ClosingBalance } from './types';

export const useBulkCreateClosingBalance = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ClosingBalance[],
    AxiosError<ApiResponse<null>>,
    BulkCreateClosingBalancePayload
  >({
    mutationFn: async payload => {
      const response = await api.generalLedger.post<ClosingBalance[]>(
        '/closing-balances/bulk',
        payload,
      );
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: closingBalanceKeys.lists(),
      });
      // Optionally invalidate Period End queries if they are related
    },
    onError: error => {
      toast.error(
        error.response?.data?.message || 'Failed to create closing balances',
      );
    },
  });
};
