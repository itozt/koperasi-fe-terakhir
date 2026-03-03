import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxGroupStructureDropdownResponse } from './types';

export const useGetDropdownTaxGroupStructure = (params?: {
  includeDeleted?: boolean;
  includeRelations?: boolean;
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxGroupStructure', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-group-structure/dropdown',
        { params },
      );
      return data as TaxGroupStructureDropdownResponse;
    },
  });
};
