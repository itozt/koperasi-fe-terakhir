import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetPurchaseOrderByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['detailPurchaseOrder', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        `purchaseOrder/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
