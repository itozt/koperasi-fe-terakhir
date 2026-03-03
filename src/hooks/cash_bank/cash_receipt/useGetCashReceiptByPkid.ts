import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetCashReceiptByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['getCashReceiptByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        `cashReceipt/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
