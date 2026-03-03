import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetBankAccountByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['getBankAccountByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        `bankAccount/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
