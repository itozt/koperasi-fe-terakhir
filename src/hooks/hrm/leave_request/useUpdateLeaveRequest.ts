import { useMutation } from '@tanstack/react-query';

import { LeaveRequestProperty } from '@/helpers/utils/hrm/leave_request';
import AxiosService from '@/services/axiosService';

interface UpdateLeaveRequest {
  pkid: string | number;
  payload: LeaveRequestProperty;
}

export const useUpdateLeaveRequest = () => {
  return useMutation({
    mutationKey: ['updateLeaveRequestByPkid'],
    mutationFn: async ({ pkid, payload }: UpdateLeaveRequest) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `leave_request/${pkid}`,
        payload,
      );
      return response.data;
    },
  });
};
