import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';

export function useRestorePeriodEnd() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<void>, Error, number>({
    mutationFn: async id => {
      const response = await api.generalLedger.raw<ApiResponse<void>>({
        url: `/period-ends/${id}/restore`,
        method: 'POST',
      });

      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: periodEndKeys.lists() });
      queryClient.invalidateQueries({ queryKey: periodEndKeys.detail(id) });
    },
  });
}
