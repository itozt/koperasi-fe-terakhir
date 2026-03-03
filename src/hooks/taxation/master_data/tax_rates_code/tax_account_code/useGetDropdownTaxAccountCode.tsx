import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountCodeDropdownResponse } from './types';

export const useGetDropdownTaxAccountCode = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string | string[];
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxAccountCode', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-account-code/dropdown',
        { params },
      );
      return data as TaxAccountCodeDropdownResponse;
    },
  });
};
