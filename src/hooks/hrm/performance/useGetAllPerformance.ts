import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPerformance = () => {
  return useQuery({
    queryKey: ['listPerformance'],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get('performance');
      return {
        data: response.data.data,
        headers: response.headers,
      };
    },
  });
};
