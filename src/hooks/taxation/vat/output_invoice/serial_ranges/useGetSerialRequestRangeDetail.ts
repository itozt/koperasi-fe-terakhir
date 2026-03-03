import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDetailResponse } from './types';

export const useGetSerialRangeDetail = (id: string, enabled = true) => {
  return useQuery({
    queryKey: ['serial-request-ranges', 'detail', id],
    enabled: Boolean(id) && enabled,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/tax/invoice-serial-range/${id}`,
      );
      return data as SerialRangeDetailResponse;
    },
  });
};

export default useGetSerialRangeDetail;
