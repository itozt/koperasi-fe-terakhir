import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxRateDropdownResponse } from './types';

export const useGetDropdownTaxRate = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string;
  keyword?: string;
  limit?: number;
}) => {
  const q: Record<string, string | number | boolean | undefined> = {
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params?.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
    ...(params?.keyword ? { keyword: params.keyword } : {}),
    ...(params?.limit ? { limit: params.limit } : {}),
  };
  return useQuery({
    queryKey: ['dropdownTaxRate', q],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-rate/dropdown',
        { params: q },
      );
      return data as TaxRateDropdownResponse;
    },
  });
};
