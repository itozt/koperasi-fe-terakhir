import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRequestIdsDropdownResponse } from './types';

export const useDropdownSerialRequestIds = () => {
  return useQuery({
    queryKey: ['serial-request-ranges', 'dropdown-requests'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-range/dropdown/requests',
      );
      return data as SerialRequestIdsDropdownResponse;
    },
  });
};

export default useDropdownSerialRequestIds;
