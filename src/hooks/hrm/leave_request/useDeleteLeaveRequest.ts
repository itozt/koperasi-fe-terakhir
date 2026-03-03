import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteLeaveRequest = () => {
  return useMutation({
    mutationFn: async (pkid: string | number) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `leave_request/${pkid}`,
      );
      return data;
    },
  });
};
