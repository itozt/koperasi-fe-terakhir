import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeSearchResponse } from './types';

export interface SerialRangeSearchParams {
  q?: string;
  request_id?: string;
  status?: string;
  start_serial?: string;
  end_serial?: string;
  page?: number;
  limit?: number;
  includeDeleted?: boolean;
  onlyDeleted?: boolean;
  [key: string]: string | number | boolean | undefined;
}

export const useSearchSerialRanges = (params: SerialRangeSearchParams) => {
  return useQuery({
    queryKey: ['serial-ranges', 'search', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-range/search',
        { params },
      );
      return data as SerialRangeSearchResponse;
    },
  });
};

export default useSearchSerialRanges;
