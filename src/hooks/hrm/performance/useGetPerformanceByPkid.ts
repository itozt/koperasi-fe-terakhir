import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetPerformanceByPkid = (pkid: string | number) => {
  return useQuery({
    queryKey: ['performance', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `performance/${pkid}`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
