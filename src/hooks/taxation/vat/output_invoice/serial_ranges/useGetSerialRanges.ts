import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeListResponse } from './types';

// Optional query params including pagination and sorting for FE use only
export type SerialRangeQueryParams = {
  start_serial?: string;
  end_serial?: string;
  status?: string;
  includeDeleted?: boolean;
  onlyDeleted?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  keyword?: string;
};

export const useGetSerialRanges = (params?: SerialRangeQueryParams) => {
  return useQuery({
    queryKey: ['serial-ranges', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-range',
        { params },
      );
      return data as SerialRangeListResponse;
    },
  });
};

export default useGetSerialRanges;
