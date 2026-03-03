import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllCustomerType = () => {
  return useQuery({
    queryKey: ['listCustomerType'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceSales.get(
        'customer/types/customer',
      );
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
