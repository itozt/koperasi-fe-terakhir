import { useMutation } from '@tanstack/react-query';

import type { BulkCreatePayload } from '@/hooks/taxation/vat/output_invoice/upload_queue/types';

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

export const useBulkCreateUploadStatus = () => {
  return useMutation<BulkCreateResponse, Error, BulkCreatePayload[]>({
    mutationFn: async (body: BulkCreatePayload[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/upload-queue/bulk',
        body,
      );
      const resp = (data?.data ?? {}) as BulkCreateResponse;
      if (resp && Array.isArray(resp.created)) {
        resp.created = resp.created.map((c: unknown) => {
          const obj = c as Record<string, unknown> & { status?: string };
          if (obj && typeof obj === 'object' && 'status' in obj) {
            return {
              ...obj,
              status: obj.status === 'QUEUED' ? 'ENQUEUED' : obj.status,
            } as unknown;
          }
          return c;
        });
      }
      return resp;
    },
  });
};

export default useBulkCreateUploadStatus;
