import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetBankReceiptByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['getBankReceiptByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        `bankReceipt/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
