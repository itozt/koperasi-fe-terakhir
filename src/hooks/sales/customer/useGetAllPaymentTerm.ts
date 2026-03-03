import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPaymentTerm = () => {
  return useQuery({
    queryKey: ['listPaymentTerms'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceSales.get(
        'customer/terms/payment',
      );
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
