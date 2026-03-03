import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetWorkShiftByPkid = (
  pkid: string | number,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['workShiftByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `work_shift/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled && !!pkid,
  });
};
