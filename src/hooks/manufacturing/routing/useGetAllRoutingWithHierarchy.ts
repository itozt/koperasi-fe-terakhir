import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllRoutingWithHierarchy = () => {
  return useQuery({
    queryKey: ['listRoutingWithHierarchy'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceManufacturing.get('routing/hierarchy');

      return data.data;
    },
  });
};
