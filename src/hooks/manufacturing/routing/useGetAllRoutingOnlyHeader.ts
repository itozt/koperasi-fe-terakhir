import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllRoutingOnlyHeader = () => {
  return useQuery({
    queryKey: ['listRouting'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceManufacturing.get('routing/headers');

      return data.data;
    },
  });
};
