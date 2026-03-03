import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountDepositTypeMappingDropdownResponse } from './types';

export const useGetDropdownTaxAccountDepositTypeMapping = (params?: {
  includeDeleted?: boolean;
  includeRelations?: boolean;
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxAccountDepositTypeMapping', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-account-deposit-type-mapping/dropdown',
        { params },
      );
      return data as TaxAccountDepositTypeMappingDropdownResponse;
    },
  });
};
