import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';

export function useForceDeletePeriodEnd() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<void>, Error, number>({
    mutationFn: async id => {
      const response = await api.generalLedger.raw<ApiResponse<void>>({
        url: `/period-ends/${id}/force`,
        method: 'DELETE',
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: periodEndKeys.lists() });
    },
  });
}
