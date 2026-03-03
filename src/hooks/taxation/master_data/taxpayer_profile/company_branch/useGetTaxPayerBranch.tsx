import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxpayerBranch } from './types';

export const useGetTaxpayerBranch = (
  id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: true,
  },
) => {
  return useQuery({
    queryKey: ['TaxpayerBranchById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/taxpayer-branch/${id}`,
        { params },
      );
      return data.data as TaxpayerBranch;
    },
  });
};
