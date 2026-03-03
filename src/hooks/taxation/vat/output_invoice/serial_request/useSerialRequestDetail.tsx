import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRequest, SerialRequestDetailResponse } from './types';

export const useSerialRequestDetail = (
  id: string | undefined,
  options?: { includeDeleted?: boolean; includeRelation?: string },
) => {
  const enabled = Boolean(id);
  const queryKey = ['serial-requests', 'detail', id, options];
  return useQuery({
    queryKey,
    enabled,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/tax/serial-request/${id}`,
        { params: options },
      );
      const res = data as SerialRequestDetailResponse;
      return res.data as SerialRequest;
    },
  });
};
