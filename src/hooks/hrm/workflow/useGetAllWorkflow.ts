import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllWorkflow = () => {
  return useQuery({
    queryKey: ['listWorkflow'],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get('workflow');
      return {
        data: response.data.data,
        headers: response.headers,
      };
    },
  });
};
