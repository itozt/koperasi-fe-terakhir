import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryUploadResult, UploadFileParams } from './types';

export function useUploadImage() {
  const queryClient = useQueryClient();

  return useMutation<CloudinaryUploadResult, AxiosError, UploadFileParams>({
    mutationFn: async ({ file, folder, tags }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (folder) formData.append('folder', folder);
      if (tags && tags.length > 0) formData.append('tags', tags.join(','));
      // Default resource_type for image is usually 'image' implied by the endpoint or parameter
      formData.append('resource_type', 'image');

      const response = await api.generalLedger
        .getAxiosInstance()
        .post<CloudinaryUploadResult>('/cloudinary/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate assets list to show new image
      queryClient.invalidateQueries({
        queryKey: cloudinaryKeys.assets({ folder: variables.folder }),
      });
      if (variables.folder) {
        queryClient.invalidateQueries({
          queryKey: cloudinaryKeys.assets({
            folder: variables.folder,
            resource_type: 'image',
          }),
        });
      }
    },
  });
}
