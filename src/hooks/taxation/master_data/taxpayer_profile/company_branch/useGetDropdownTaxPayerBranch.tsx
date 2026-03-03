import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxpayerBranchDropdownResponse } from './types';

export const useGetDropdownTaxpayerBranch = (params?: {
  taxpayerId?: string;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxpayerBranch', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/taxpayer-branch/dropdown',
        { params: params?.taxpayerId ? { taxpayerId: params.taxpayerId } : {} },
      );
      return data as TaxpayerBranchDropdownResponse;
    },
  });
};
