import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRequestListResponse } from './types';

export interface UseSerialRequestSearchGetParams {
  status?: string;
  year?: number;
  strategy?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  includeDeleted?: boolean;
  onlyDeleted?: boolean;
  includeRelation?: string; // 'ranges'
}

export const useSerialRequestSearchGet = (
  params?: UseSerialRequestSearchGetParams,
) => {
  const queryKey = ['serial-requests', 'search', 'get', params];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-request/search',
        { params },
      );
      const res = data as SerialRequestListResponse;
      return res.data; // { data, total }
    },
  });
};
