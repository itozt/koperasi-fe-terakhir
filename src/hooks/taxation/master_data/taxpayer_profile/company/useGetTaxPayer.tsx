import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { Taxpayer } from './types';

export const useGetTaxPayer = (
  taxpayer_id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: true,
  },
) => {
  return useQuery({
    queryKey: ['TaxPayerById', taxpayer_id, params],
    enabled: !!taxpayer_id,
    queryFn: async () => {
      if (!taxpayer_id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/taxpayer/${taxpayer_id}`,
        { params },
      );
      return data.data as Taxpayer;
    },
  });
};
