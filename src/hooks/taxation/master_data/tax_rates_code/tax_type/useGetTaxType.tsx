import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxType } from './types';

export const useGetTaxType = (
  id: string | undefined,
  params: { includeRelation?: boolean; includeDeleted?: boolean } = {
    includeRelation: true,
    includeDeleted: true,
  },
) => {
  return useQuery({
    queryKey: ['TaxTypeById', id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-type/${id}`,
        { params },
      );
      return data.data as TaxType;
    },
  });
};
