import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxEffectiveRate } from './types';

export const useGetTaxEffectiveRate = (
  id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: true,
  },
) => {
  return useQuery({
    queryKey: ['TaxEffectiveRateById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-effective-rate/${id}`,
        { params },
      );
      return data.data as TaxEffectiveRate;
    },
  });
};
