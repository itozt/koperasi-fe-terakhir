import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxRate } from './types';

export const useGetTaxRate = (
  id: string | undefined,
  params: { includeRelation?: boolean | string; includeDeleted?: boolean } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  const q: Record<string, string | number | boolean | undefined> = {
    ...(params.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };
  return useQuery({
    queryKey: ['TaxRateById', id, q],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-rate/${id}`,
        { params: q },
      );
      return data.data as TaxRate;
    },
  });
};
