import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllListBank = () => {
  return useQuery({
    queryKey: ['listBank'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get('listBank');
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
