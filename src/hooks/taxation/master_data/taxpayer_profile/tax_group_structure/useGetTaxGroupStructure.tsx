import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxGroupStructure } from './types';

export const useGetTaxGroupStructure = (
  id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: true,
  },
) => {
  return useQuery({
    queryKey: ['TaxGroupStructureById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-group-structure/${id}`,
        { params },
      );
      return data.data as TaxGroupStructure;
    },
  });
};
