import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import type { BulkDeleteParams, CloudinaryBulkDeleteResult } from './types';

export function useBulkDeleteAssets() {
  const queryClient = useQueryClient();

  return useMutation<CloudinaryBulkDeleteResult, AxiosError, BulkDeleteParams>({
    mutationFn: async params => {
      // Axios delete with body requires 'data' property in config
      const response = await api.generalLedger
        .getAxiosInstance()
        .delete<CloudinaryBulkDeleteResult>('/cloudinary/assets/bulk', {
          data: params,
        });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cloudinary', 'assets'] });
    },
  });
}
