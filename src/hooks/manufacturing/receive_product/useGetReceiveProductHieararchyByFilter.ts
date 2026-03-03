import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetReceiveProductHieararchyByFilter = (filter: string) => {
  return useQuery({
    queryKey: ['listReceiveProductHeararchy'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `receiveProduct/hierarchy?filter=${filter}`,
      );
      return data.data;
    },
  });
};
