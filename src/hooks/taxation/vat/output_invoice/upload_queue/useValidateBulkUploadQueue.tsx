import { useMutation } from '@tanstack/react-query';

import type {
  UploadQueueItemDTO,
  ValidateBulkResponse,
} from '@/hooks/taxation/vat/output_invoice/upload_queue/types';

import AxiosService from '@/services/axiosService';

export const useValidateBulkUploadQueue = () => {
  return useMutation<ValidateBulkResponse, Error, string[]>({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/upload-queue/validate-bulk',
        { ids },
      );
      const resp = data.data as ValidateBulkResponse;
      // defensive normalization if backend includes item arrays in response
      const maybe = data?.data as Record<string, unknown> | undefined;
      const normalizeArray = (arr: unknown[]) =>
        arr.map((it: unknown) => {
          const obj = it as UploadQueueItemDTO & Record<string, unknown>;
          return obj && (obj.status as string) === 'QUEUED'
            ? { ...obj, status: 'ENQUEUED' }
            : it;
        });
      if (maybe?.items && Array.isArray(maybe.items)) {
        const items = maybe.items as unknown[];
        const _normalized = normalizeArray(items);
        const mutable = maybe as Record<string, unknown> & {
          items?: unknown[];
        };
        mutable.items = _normalized;
      }
      if (maybe?.created && Array.isArray(maybe.created)) {
        const created = maybe.created as unknown[];
        const _normalized = normalizeArray(created);
        const mutable = maybe as Record<string, unknown> & {
          created?: unknown[];
        };
        mutable.created = _normalized;
      }
      if (maybe?.rows && Array.isArray(maybe.rows)) {
        const rows = maybe.rows as unknown[];
        const _normalized = normalizeArray(rows);
        const mutable = maybe as Record<string, unknown> & { rows?: unknown[] };
        mutable.rows = _normalized;
      }
      return resp;
    },
  });
};

export default useValidateBulkUploadQueue;
