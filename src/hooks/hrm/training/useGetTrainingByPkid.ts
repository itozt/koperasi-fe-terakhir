import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetTrainingByPkid = (pkid: string | number) => {
  return useQuery({
    queryKey: ['training', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `training/${pkid}`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
