import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetCashDisbursementByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['getCashDisbursementByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        `cashDisbursement/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
