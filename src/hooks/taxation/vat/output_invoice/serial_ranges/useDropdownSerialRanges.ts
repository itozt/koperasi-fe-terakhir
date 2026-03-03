import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDropdownResponse } from './types';

export const useDropdownSerialRanges = (
  params?: Record<string, string | number | boolean | undefined>,
) => {
  return useQuery({
    queryKey: ['serial-ranges', 'dropdown', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-range/dropdown',
        { params },
      );
      return data as SerialRangeDropdownResponse;
    },
  });
};

export default useDropdownSerialRanges;
