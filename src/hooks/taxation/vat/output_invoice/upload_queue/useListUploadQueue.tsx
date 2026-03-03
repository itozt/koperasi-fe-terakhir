import { useQuery } from '@tanstack/react-query';

import type {
  UploadQueueItemDTO,
  UploadQueueListResponse,
} from '@/hooks/taxation/vat/output_invoice/upload_queue/types';

import AxiosService from '@/services/axiosService';

export const useListUploadQueue = (params?: Record<string, unknown>) => {
  return useQuery<UploadQueueListResponse, Error>({
    queryKey: ['uploadQueue', params ?? {}],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/upload-queue',
        { params },
      );
      // Normalize server-side status tokens to the client canonical value.
      // The backend may still emit 'QUEUED' in some flows; map it to 'ENQUEUED'
      // so the UI can consistently treat enqueued queue items the same.
      const payload = data.data as UploadQueueListResponse;
      if (payload && Array.isArray(payload.items)) {
        payload.items = payload.items.map((r: UploadQueueItemDTO) => ({
          ...r,
          // normalize legacy server token
          status: (r.status as string) === 'QUEUED' ? 'ENQUEUED' : r.status,
        }));
      }
      return payload;
    },
  });
};

export default useListUploadQueue;
