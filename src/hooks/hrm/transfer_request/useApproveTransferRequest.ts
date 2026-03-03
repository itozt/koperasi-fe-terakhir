import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface ApproveTransferRequestParams {
  pkid: number | undefined;
  approver_pkid: number;
}

export const useApproveTransferRequest = () => {
  return useMutation({
    mutationKey: ['approveTransferRequest'],
    mutationFn: async ({
      pkid,
      approver_pkid,
    }: ApproveTransferRequestParams) => {
      const { data } = await AxiosService.AxiosServiceHRM.put(
        `employee_transfer/${pkid}/approve`,
        { approver_pkid },
      );
      return data;
    },
  });
};
