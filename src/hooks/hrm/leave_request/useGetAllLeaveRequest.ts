import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllLeaveRequest = () => {
  return useQuery({
    queryKey: ['listLeaveRequest'],
    queryFn: async () => {
      const { data, headers } =
        await AxiosService.AxiosServiceHRM.get('leave_request');
      return { data: data.data, headers };
    },
  });
};
