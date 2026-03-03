import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryHealthResponse } from './types';

export function useCloudinaryHealth() {
  return useQuery({
    queryKey: cloudinaryKeys.health(),
    queryFn: async () => {
      const response = await api.generalLedger
        .getAxiosInstance()
        .get<CloudinaryHealthResponse>('/cloudinary/health');
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
  });
}
