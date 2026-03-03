import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxTypeDropdownResponse } from './types';

export const useGetDropdownTaxType = () => {
  return useQuery({
    queryKey: ['dropdownTaxType'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-type/dropdown',
      );
      return data as TaxTypeDropdownResponse;
    },
  });
};
