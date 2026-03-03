import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { PersonalTaxAllowance } from './types';

export const useGetPersonalTaxAllowance = (
  id: string | undefined,
  params: { includeRelation?: boolean; includeDeleted?: boolean } = {
    includeRelation: true,
    includeDeleted: true,
  },
) => {
  return useQuery({
    queryKey: ['PersonalTaxAllowanceById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/personal-tax-allowance/${id}`,
        { params },
      );
      return data.data as PersonalTaxAllowance;
    },
  });
};
