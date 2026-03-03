import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { DepositTypeCodeDropdownResponse } from './types';

export const useGetDropdownDepositTypeCode = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string | string[];
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownDepositTypeCode', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/deposit-type-code/dropdown',
        { params },
      );
      return data as DepositTypeCodeDropdownResponse;
    },
  });
};
