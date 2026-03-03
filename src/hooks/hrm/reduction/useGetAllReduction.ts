import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllReduction = () => {
  return useQuery({
    queryKey: ['listReduction'],
    queryFn: async () => {
      const { data, headers } =
        await AxiosService.AxiosServiceHRM.get('reduction');
      return { data: data.data, headers };
    },
  });
};
