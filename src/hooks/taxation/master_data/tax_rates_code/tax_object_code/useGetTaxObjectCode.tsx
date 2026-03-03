import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxObjectCode } from './types';

export const useGetTaxObjectCode = (
  id: string | undefined,
  params: {
    includeRelation?: boolean | string | string[];
    includeDeleted?: boolean;
  } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxObjectCodeById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-object-code/${id}`,
        { params },
      );
      return data.data as TaxObjectCode;
    },
  });
};
