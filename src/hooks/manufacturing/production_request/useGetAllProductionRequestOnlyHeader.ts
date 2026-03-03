import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllProductionRequestOnlyHeader = () => {
  return useQuery({
    queryKey: ['listProductionRequestOnlyHeader'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        'productionRequest/headers',
      );
      return data.data;
    },
  });
};
