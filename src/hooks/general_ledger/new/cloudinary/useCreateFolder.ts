import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CreateFolderParams } from './types';

export function useCreateFolder() {
  const queryClient = useQueryClient();

  return useMutation<
    { success: boolean; path: string },
    AxiosError,
    CreateFolderParams
  >({
    mutationFn: async params => {
      const response = await api.generalLedger.getAxiosInstance().post<{
        success: boolean;
        path: string;
      }>('/cloudinary/folders', params);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cloudinaryKeys.folders() }); // Invalidate root folders
      // Ideally invalidate the specific parent folder key if we knew it,
      // but creating a folder invalidates the list of folders.
    },
  });
}
