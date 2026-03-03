import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllEligibleProductionRequest = (enabled = true) => {
  return useQuery({
    queryKey: ['productionOrder/eligible-requests'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `productionOrder/eligible-requests`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
