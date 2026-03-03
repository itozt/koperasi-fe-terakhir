import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllWorkCenter = () => {
  return useQuery({
    queryKey: ['listWorkCentre'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceManufacturing.get('workCenter');
      return data.data;
    },
  });
};
