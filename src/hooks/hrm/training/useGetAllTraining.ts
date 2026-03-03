import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllTraining = () => {
  return useQuery({
    queryKey: ['listTraining'],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get('training');
      return {
        data: response.data.data,
        headers: response.headers,
      };
    },
  });
};
