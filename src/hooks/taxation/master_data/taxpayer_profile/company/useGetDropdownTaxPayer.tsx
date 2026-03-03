import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxpayerDropdown } from './types';

export const useGetDropdownTaxpayer = (params?: { taxpayerId?: string }) => {
  return useQuery({
    queryKey: ['dropdownTaxpayer', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/taxpayer/dropdown',
        { params: params?.taxpayerId ? { taxpayerId: params.taxpayerId } : {} },
      );
      return data.data as TaxpayerDropdown[];
    },
  });
};
