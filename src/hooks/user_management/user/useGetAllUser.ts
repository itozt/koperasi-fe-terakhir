import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllUser = () => {
  return useQuery({
    queryKey: ['listUser'],
    queryFn: async () => {
      const response =
        await AxiosService.AxiosServiceUserManagement.get('user');
      return response.data;
    },
  });
};
