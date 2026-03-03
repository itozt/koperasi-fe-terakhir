import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse, TaxObjectCodeDropdownItem } from './types';

export const useGetDropdownTaxObjectCode = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string | string[];
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxObjectCode', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-object-code/dropdown',
        { params },
      );
      return data as BaseServiceResponse<TaxObjectCodeDropdownItem[]>;
    },
  });
};
