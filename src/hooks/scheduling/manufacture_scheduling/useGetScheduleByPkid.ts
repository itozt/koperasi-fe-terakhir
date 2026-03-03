import { useQuery } from '@tanstack/react-query';

import { ScheduleProperty } from '@/helpers/utils/scheduling/schedule';
import AxiosService from '@/services/axiosService';

export const useGetScheduleByPkid = (pkid: number) => {
  return useQuery({
    queryKey: ['schedule', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceScheduling.get(
        `scheduling/${pkid}`,
      );
      return data.data as ScheduleProperty;
    },
    enabled: !!pkid, // Only run query if pkid exists
  });
};
