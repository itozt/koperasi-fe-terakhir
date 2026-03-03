import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllProductionOrderStatus = () => {
  return useQuery({
    queryKey: ['listProductionOrderStatus'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        'productionOrder/statuses',
      );
      return data.data;
    },
  });
};
