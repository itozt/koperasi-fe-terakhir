import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryListFoldersResponse } from './types';

export function useListFolders(parentFolder?: string) {
  return useQuery({
    queryKey: cloudinaryKeys.folders(parentFolder),
    queryFn: async () => {
      const url = parentFolder
        ? `/cloudinary/folders?parent=${encodeURIComponent(parentFolder)}`
        : '/cloudinary/folders';

      const response = await api.generalLedger
        .getAxiosInstance()
        .get<CloudinaryListFoldersResponse>(url);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
