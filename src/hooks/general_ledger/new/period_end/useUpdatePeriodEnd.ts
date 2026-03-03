import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { PeriodEnd, UpdatePeriodEndRequest } from './types';

interface MutationParams {
  id: number;
  data: UpdatePeriodEndRequest;
}

export function useUpdatePeriodEnd() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<PeriodEnd>, Error, MutationParams>({
    mutationFn: async ({ id, data }) => {
      const response = await api.generalLedger.raw<ApiResponse<PeriodEnd>>({
        url: `/period-ends/${id}`,
        method: 'PUT',
        data,
      });

      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: periodEndKeys.lists() });
      queryClient.invalidateQueries({ queryKey: periodEndKeys.detail(id) });
    },
  });
}
