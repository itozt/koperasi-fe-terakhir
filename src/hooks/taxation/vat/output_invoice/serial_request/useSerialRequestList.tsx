import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRequest } from './types';

export interface UseSerialRequestListParams {
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  includeRelation?: string; // e.g., 'ranges'
  includeDeleted?: boolean;
  status?: string;
  year?: number;
}

export const useSerialRequestList = (params?: UseSerialRequestListParams) => {
  const queryKey = ['serial-requests', 'list', params];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-request',
        { params },
      );
      const root: unknown = data;
      if (
        typeof root === 'object' &&
        root !== null &&
        'data' in (root as Record<string, unknown>)
      ) {
        const payload = (root as Record<string, unknown>).data as unknown;
        // Case 1: payload is an array of SerialRequest
        if (Array.isArray(payload)) {
          const arr = payload as SerialRequest[];
          return { data: arr, total: arr.length };
        }
        // Case 2: payload is an object with { data: SerialRequest[]; total: number }
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'data' in (payload as Record<string, unknown>) &&
          Array.isArray((payload as Record<string, unknown>).data as unknown[])
        ) {
          const obj = payload as unknown as {
            data: SerialRequest[];
            total?: number;
          };
          return {
            data: obj.data,
            total: typeof obj.total === 'number' ? obj.total : obj.data.length,
          };
        }
        // Case 3: payload is an object with { items: SerialRequest[]; total?: number }
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'items' in (payload as Record<string, unknown>) &&
          Array.isArray((payload as Record<string, unknown>).items as unknown[])
        ) {
          const obj = payload as unknown as {
            items: SerialRequest[];
            total?: number;
          };
          return {
            data: obj.items,
            total: typeof obj.total === 'number' ? obj.total : obj.items.length,
          };
        }
      }
      return { data: [], total: 0 } as { data: SerialRequest[]; total: number };
    },
  });
};
