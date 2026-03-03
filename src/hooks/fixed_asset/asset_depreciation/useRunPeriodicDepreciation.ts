import { useMutation } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/types/api/core';

export const useRunPeriodicDepreciation = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await api.fixedAsset.raw<ApiResponse<unknown>>({
        url: '/asset/run-periodic-depreciation',
        method: 'POST',
      });
      return response.data;
    },
  });
};
