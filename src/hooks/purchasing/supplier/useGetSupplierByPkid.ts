import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetSupplierByPkid = (pkid: number | string, enabled = true) => {
  return useQuery({
    queryKey: [pkid, 'detailSupplier'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        `supplier/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
