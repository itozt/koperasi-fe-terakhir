import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountDepositTypeMapping } from './types';

export const useGetTaxAccountDepositTypeMapping = (
  id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxAccountDepositTypeMappingById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-account-deposit-type-mapping/${id}`,
        { params },
      );
      return data.data as TaxAccountDepositTypeMapping;
    },
  });
};
