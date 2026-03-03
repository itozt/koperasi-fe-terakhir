import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeListResponse } from './types';

export const useGetSerialRangesByRequest = (
  requestId: string,
  params?: Record<string, string | number | boolean | undefined>,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['serial-ranges', 'by-request', requestId, params],
    enabled: Boolean(requestId) && enabled,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/tax/invoice-serial-range/by-request/${requestId}`,
        { params },
      );
      return data as SerialRangeListResponse;
    },
  });
};

export default useGetSerialRangesByRequest;
