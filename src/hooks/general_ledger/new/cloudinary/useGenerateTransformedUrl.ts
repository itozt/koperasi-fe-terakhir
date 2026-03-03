import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinaryTransformResponse, TransformURLParams } from './types';

export function useGenerateTransformedUrl(params: TransformURLParams) {
  return useQuery({
    queryKey: cloudinaryKeys.transform(params),
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      queryParams.append('public_id', params.public_id);
      if (params.width) queryParams.append('width', params.width.toString());
      if (params.height) queryParams.append('height', params.height.toString());
      if (params.crop) queryParams.append('crop', params.crop);
      if (params.quality) queryParams.append('quality', params.quality);
      if (params.format) queryParams.append('format', params.format);

      const response = await api.generalLedger
        .getAxiosInstance()
        .get<CloudinaryTransformResponse>(
          `/cloudinary/transform?${queryParams.toString()}`,
        );
      return response.data;
    },
    enabled: !!params.public_id,
    staleTime: Infinity, // URLs with same params are immutable
  });
}
