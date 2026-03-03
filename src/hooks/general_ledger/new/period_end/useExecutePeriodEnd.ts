import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { CreatePeriodEndRequest, PeriodEnd } from './types';

export function useExecutePeriodEnd() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<PeriodEnd>, Error, CreatePeriodEndRequest>({
    mutationFn: async data => {
      const response = await api.generalLedger.raw<ApiResponse<PeriodEnd>>({
        url: '/period-ends/execute',
        method: 'POST',
        data,
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: periodEndKeys.lists() });
    },
  });
}
