import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocumentDropdownResponse } from './types';

export const useGetDropdownTaxDocument = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean;
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxDocument', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-document/dropdown',
        { params },
      );
      return data as TaxDocumentDropdownResponse;
    },
  });
};
