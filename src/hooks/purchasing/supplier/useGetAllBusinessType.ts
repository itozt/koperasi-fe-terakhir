import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllBusinessType = () => {
  return useQuery({
    queryKey: ['listBusinessType'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'supplier/business-types',
      );
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
