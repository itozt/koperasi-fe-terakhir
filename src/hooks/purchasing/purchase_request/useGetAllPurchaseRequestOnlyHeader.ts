import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPurchaseRequestOnlyHeader = () => {
  return useQuery({
    queryKey: ['listPurchaseRequestHeader'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'purchaseRequest/headers',
      );
      return data.data;
    },
  });
};
