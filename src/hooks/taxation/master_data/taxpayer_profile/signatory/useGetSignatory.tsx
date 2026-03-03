import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, SignatoryRow } from './types';

export const useGetSignatoryDetail = (
  id: string | undefined,
  params: { includeRelation?: boolean; includeDeleted?: boolean } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['SignatoryById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get<
        BaseApiResponse<SignatoryRow>
      >(`/master/signatory/${id}`, { params });
      return data.data as SignatoryRow;
    },
  });
};
