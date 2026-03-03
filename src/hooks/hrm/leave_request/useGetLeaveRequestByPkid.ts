import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetLeaveRequestByPkid = (pkid: string | number) => {
  return useQuery({
    queryKey: ['leaveRequest', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `leave_request/${pkid}`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
