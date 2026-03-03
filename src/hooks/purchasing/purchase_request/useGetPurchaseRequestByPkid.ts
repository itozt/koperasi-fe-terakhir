import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetPurchaseRequestByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: [pkid, 'detailPurchaseRequest'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        `purchaseRequest/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
