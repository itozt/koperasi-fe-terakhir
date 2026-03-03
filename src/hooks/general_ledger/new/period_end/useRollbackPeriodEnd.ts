import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { PeriodEnd } from './types';

interface RollbackPeriodEndParams {
  id: number;
  reason?: string;
}

export function useRollbackPeriodEnd() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<PeriodEnd>, Error, RollbackPeriodEndParams>({
    mutationFn: async ({ id, reason }) => {
      const response = await api.generalLedger.raw<ApiResponse<PeriodEnd>>({
        url: `/period-ends/${id}/rollback`,
        method: 'POST',
        data: { reason },
      });

      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: periodEndKeys.lists() });
      queryClient.invalidateQueries({ queryKey: periodEndKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: periodEndKeys.summary(id) });
    },
  });
}
