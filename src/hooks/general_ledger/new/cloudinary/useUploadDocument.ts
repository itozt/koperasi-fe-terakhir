import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryUploadResult, UploadFileParams } from './types';

export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation<CloudinaryUploadResult, AxiosError, UploadFileParams>({
    mutationFn: async ({ file, folder, tags }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (folder) formData.append('folder', folder);
      if (tags && tags.length > 0) formData.append('tags', tags.join(','));
      // Explicitly set resource_type for documents/raw files
      formData.append('resource_type', 'raw');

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
      queryClient.invalidateQueries({
        queryKey: cloudinaryKeys.assets({ folder: variables.folder }),
      });
      if (variables.folder) {
        queryClient.invalidateQueries({
          queryKey: cloudinaryKeys.assets({
            folder: variables.folder,
            resource_type: 'raw',
          }),
        });
      }
    },
  });
}
