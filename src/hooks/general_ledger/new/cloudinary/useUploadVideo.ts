import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryUploadResult, UploadFileParams } from './types'; // Importing generic types

// Generic upload hook if needed, or specific for video
export function useUploadVideo() {
  const queryClient = useQueryClient();

  return useMutation<CloudinaryUploadResult, AxiosError, UploadFileParams>({
    mutationFn: async ({ file, folder, tags }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (folder) formData.append('folder', folder);
      if (tags && tags.length > 0) formData.append('tags', tags.join(','));
      formData.append('resource_type', 'video');

      const response = await api.generalLedger
        .getAxiosInstance()
        .post<CloudinaryUploadResult>('/cloudinary/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 0, // No timeout for videos? Or large timeout
        });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: cloudinaryKeys.assets({ folder: variables.folder }),
      });
      if (variables.folder) {
        queryClient.invalidateQueries({
          queryKey: cloudinaryKeys.assets({
            folder: variables.folder,
            resource_type: 'video',
          }),
        });
      }
    },
  });
}
