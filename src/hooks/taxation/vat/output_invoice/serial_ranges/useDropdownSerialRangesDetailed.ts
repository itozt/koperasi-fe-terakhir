import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDropdownDetailedResponse } from './types';

export const useDropdownSerialRangesDetailed = (
  params?: Record<string, string | number | boolean | undefined>,
) => {
  return useQuery({
    queryKey: ['serial-ranges', 'dropdown-detailed', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-range/dropdown/detailed',
        { params },
      );
      return data as SerialRangeDropdownDetailedResponse;
    },
  });
};

export default useDropdownSerialRangesDetailed;
