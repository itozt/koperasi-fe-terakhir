import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetTransferRequestByPkid = (pkid: string | number) => {
  return useQuery({
    queryKey: ['transferRequest', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `employee_transfer/${pkid}`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
