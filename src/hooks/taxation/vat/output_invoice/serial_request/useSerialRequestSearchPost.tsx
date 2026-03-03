import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRequestListResponse } from './types';

export type SerialRequestSearchBody = {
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
  includeRelation?: string;
};

export const useSerialRequestSearchPost = (body?: SerialRequestSearchBody) => {
  const queryKey = ['serial-requests', 'search', 'post', body];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/search',
        body ?? {},
      );
      const res = data as SerialRequestListResponse;
      return res.data;
    },
  });
};
