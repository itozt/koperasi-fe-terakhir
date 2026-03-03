import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountDropdownResponse } from './types';

export const useGetDropdownTaxAccount = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string | string[];
  keyword?: string;
  limit?: number;
  taxpayer_id?: string;
  tax_type_id?: string;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxAccount', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-account/dropdown',
        {
          params: {
            ...params,
            ...(params?.includeDeleted !== undefined && {
              includeDeleted: String(params.includeDeleted),
            }),
            ...(params?.includeRelation !== undefined && {
              includeRelation: Array.isArray(params.includeRelation)
                ? params.includeRelation.join(',')
                : String(params.includeRelation),
            }),
          },
        },
      );
      return data as TaxAccountDropdownResponse;
    },
  });
};
