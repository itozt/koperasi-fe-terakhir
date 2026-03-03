import { useQuery } from '@tanstack/react-query';

import type {
  UploadJobDTO,
  UploadJobListResponse,
} from '@/hooks/taxation/vat/output_invoice/uploadStatus/types';

import AxiosService from '@/services/axiosService';

export const useListUploadStatus = (params?: Record<string, unknown>) => {
  return useQuery<UploadJobListResponse, Error>({
    queryKey: ['uploadStatus', params ?? {}],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/upload-jobs',
        { params },
      );
      // Backend sometimes returns items under different keys (jobs/items).
      const inner = (data && (data.data ?? data)) as
        | Record<string, unknown>
        | undefined;
      const itemsRaw: unknown[] = Array.isArray(inner?.jobs)
        ? (inner?.jobs as unknown[])
        : Array.isArray(inner?.items)
          ? (inner?.items as unknown[])
          : [];
      const total =
        typeof inner?.total === 'number' ? (inner?.total as number) : undefined;

      const items = itemsRaw.map((r: unknown) => {
        const row = r as UploadJobDTO & Record<string, unknown>;
        return {
          ...row,
          status: (row.status as string) === 'QUEUED' ? 'ENQUEUED' : row.status,
        } as UploadJobDTO;
      });

      return { items, total } as UploadJobListResponse;
    },
  });
};

export default useListUploadStatus;
