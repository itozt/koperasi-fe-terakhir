import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxPeriodDropdownResponse } from './types';

export const useGetDropdownTaxPeriod = (params?: {
  includeDeleted?: boolean;
  includeRelations?: boolean;
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxPeriod', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-period/dropdown',
        { params },
      );
      return data as TaxPeriodDropdownResponse;
    },
  });
};
