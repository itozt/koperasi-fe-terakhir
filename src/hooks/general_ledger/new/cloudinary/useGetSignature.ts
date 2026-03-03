import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { cloudinaryKeys } from './query-keys';
import type { CloudinarySignatureResponse, GetSignatureParams } from './types';

export function useGetSignature(params?: GetSignatureParams) {
  // We use a small interval to key the signature to avoid stale signatures while not fetching on every render if params haven't changed
  const interval = Math.floor(Date.now() / 60000); // 1-minute intervals

  return useQuery({
    queryKey: cloudinaryKeys.signature({ ...params, interval }),
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params?.folder) queryParams.append('folder', params.folder);
      if (params?.public_id_prefix)
        queryParams.append('public_id_prefix', params.public_id_prefix);
      if (params?.upload_preset)
        queryParams.append('upload_preset', params.upload_preset);

      const queryString = queryParams.toString();
      const url = `/cloudinary/signature${queryString ? `?${queryString}` : ''}`;

      const response = await api.generalLedger
        .getAxiosInstance()
        .get<CloudinarySignatureResponse>(url);
      return response.data;
    },
    staleTime: 50 * 1000, // 50 seconds (signatures expire, usually valid for 1 hour but good to refresh)
    gcTime: 55 * 1000,
  });
}
