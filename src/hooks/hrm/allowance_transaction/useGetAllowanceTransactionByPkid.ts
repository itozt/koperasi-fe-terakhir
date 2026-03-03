import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllowanceTransactionByPkid = (pkid: string | number) => {
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `allowance_transaction/${pkid}`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
