import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetReceiveProductByFilter = (filter: string, pkid: number) => {
  return useQuery({
    queryKey: ['listReceiveProductWithFilter'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `receiveProduct/headers/filter?${filter}=${pkid}`,
      );
      return data.data;
    },
  });
};
