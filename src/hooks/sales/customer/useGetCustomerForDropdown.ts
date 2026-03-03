import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetCustomerForDropdown = () => {
  return useQuery({
    queryKey: ['getCustomerForDropdown'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceSales.get('customer');
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
