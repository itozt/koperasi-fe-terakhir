import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetCashAccountByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['getCashAccountByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        `cashAccount/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
