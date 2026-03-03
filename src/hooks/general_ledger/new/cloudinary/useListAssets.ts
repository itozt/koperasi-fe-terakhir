import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryListResourcesResponse } from './types';

export function useListAssets(params?: {
  folder?: string;
  resource_type?: string;
}) {
  return useQuery({
    queryKey: cloudinaryKeys.assets(params),
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params?.folder) queryParams.append('folder', params.folder);
      if (params?.resource_type)
        queryParams.append('resource_type', params.resource_type);

      const queryString = queryParams.toString();
      const url = `/cloudinary/assets${queryString ? `?${queryString}` : ''}`;

      const response = await api.generalLedger
        .getAxiosInstance()
        .get<CloudinaryListResourcesResponse>(url);
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
  });
}
