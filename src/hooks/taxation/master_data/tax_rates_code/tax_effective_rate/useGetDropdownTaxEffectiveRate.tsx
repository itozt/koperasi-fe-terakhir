import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxEffectiveRateDropdownResponse } from './types';

export const useGetDropdownTaxEffectiveRate = (params?: {
  includeDeleted?: boolean;
  includeRelations?: boolean;
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxEffectiveRate', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-effective-rate/dropdown',
        { params },
      );
      return data as TaxEffectiveRateDropdownResponse;
    },
  });
};
