import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPurchaseOrderHeaderOnly = () => {
  return useQuery({
    queryKey: ['listPurchaseOrderHeaderOnly'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'purchaseOrder/headers',
      );
      return data.data;
    },
  });
};
