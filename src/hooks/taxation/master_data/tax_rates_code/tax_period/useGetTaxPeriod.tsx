import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxPeriod } from './types';

export const useGetTaxPeriod = (
  id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxPeriodById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-period/${id}`,
        { params },
      );
      return data.data as TaxPeriod;
    },
  });
};
