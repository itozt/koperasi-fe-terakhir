import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllProductionOrderOnlyHeader = () => {
  return useQuery({
    queryKey: ['listProductionOrderOnlyHeader'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        'productionOrder/headers',
      );
      return data.data;
    },
  });
};
