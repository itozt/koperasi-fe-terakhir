import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';

export function useDeleteAsset() {
  const queryClient = useQueryClient();

  return useMutation<
    { success: boolean },
    AxiosError,
    { publicId: string; resourceType?: string }
  >({
    mutationFn: async ({ publicId, resourceType = 'image' }) => {
      // Backend likely expects resource_type as query param or part of path
      // Assuming query param for now based on typical patterns
      const response = await api.generalLedger.getAxiosInstance().delete<{
        success: boolean;
      }>(`/cloudinary/assets/${encodeURIComponent(publicId)}`, {
        params: { resource_type: resourceType },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate specific asset cache
      queryClient.invalidateQueries({
        queryKey: cloudinaryKeys.asset(
          variables.publicId,
          variables.resourceType,
        ),
      });

      // We don't know the exact folder so we might want to invalidate all assets or try to guess.
      // Ideally, the mutation result or variables would contain the folder, but publicId often contains folder path.
      // For now, invalidate all assets queries to be safe is a bit heavy, but maybe just strict listings?
      queryClient.invalidateQueries({ queryKey: ['cloudinary', 'assets'] }); // Broad invalidation
    },
  });
}
