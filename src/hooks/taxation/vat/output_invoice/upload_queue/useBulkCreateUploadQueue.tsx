import { useMutation } from '@tanstack/react-query';

import type {
  BulkCreatePayload,
  UploadQueueItemDTO,
} from '@/hooks/taxation/vat/output_invoice/upload_queue/types';

import AxiosService from '@/services/axiosService';

export interface BulkCreateResponse {
  requested: number;
  created: unknown[];
  invalid: Array<{
    id?: string | null;
    reason: string;
    details?: unknown;
  }>;
}

export const useBulkCreateUploadQueue = () => {
  return useMutation<BulkCreateResponse, Error, BulkCreatePayload[]>({
    mutationFn: async (body: BulkCreatePayload[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/upload-queue/bulk',
        body,
      );
      // backend returns { isSuccess, message, status, data: { requested, created, invalid } }
      const resp = (data?.data ?? {}) as BulkCreateResponse;
      // defensively normalize any created items that may include legacy status 'QUEUED'
      if (resp && Array.isArray(resp.created)) {
        resp.created = resp.created.map((c: unknown) => {
          const obj = c as UploadQueueItemDTO & Record<string, unknown>;
          if (obj && typeof obj === 'object' && 'status' in obj) {
            return {
              ...obj,
              status:
                (obj.status as string) === 'QUEUED' ? 'ENQUEUED' : obj.status,
            };
          }
          return c;
        });
      }
      return resp;
    },
  });
};

export default useBulkCreateUploadQueue;
