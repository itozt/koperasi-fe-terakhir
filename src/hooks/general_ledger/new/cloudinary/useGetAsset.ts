import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryGetAssetResponse } from './types';

export function useGetAsset(publicId: string, resourceType: string = 'image') {
  return useQuery({
    queryKey: cloudinaryKeys.asset(publicId, resourceType),
    queryFn: async () => {
      const response = await api.generalLedger
        .getAxiosInstance()
        .get<CloudinaryGetAssetResponse>(
          `/cloudinary/assets/${encodeURIComponent(publicId)}?resource_type=${resourceType}`,
        );
      return response.data;
    },
    enabled: !!publicId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
