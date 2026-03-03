import { useMutation } from '@tanstack/react-query';

import { LeaveRequestProperty } from '@/helpers/utils/hrm/leave_request';
import AxiosService from '@/services/axiosService';

export const useCreateLeaveRequest = () => {
  return useMutation({
    mutationFn: async (payload: LeaveRequestProperty) => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        'leave_request',
        payload,
      );
      return data;
    },
  });
};
