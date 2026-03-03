import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllDeliveryStatus = () => {
  return useQuery({
    queryKey: ['listDeliveryStatus'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'purchaseOrder/status/delivery',
      );
      return data.data;
    },
  });
};
