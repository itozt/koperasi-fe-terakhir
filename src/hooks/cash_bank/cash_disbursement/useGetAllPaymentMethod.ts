import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPaymentMethod = () => {
  return useQuery({
    queryKey: ['listPaymentMethods'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        'cashDisbursement/payment-methods',
      );
      return data.data;
    },
  });
};
