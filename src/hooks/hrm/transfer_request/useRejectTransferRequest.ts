import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface RejectTransferRequestParams {
  pkid: number;
  approver_pkid: number;
  rejection_reason?: string;
}

export const useRejectTransferRequest = () => {
  return useMutation({
    mutationKey: ['rejectTransferRequest'],
    mutationFn: async ({
      pkid,
      approver_pkid,
      rejection_reason,
    }: RejectTransferRequestParams) => {
      const { data } = await AxiosService.AxiosServiceHRM.put(
        `employee_transfer/${pkid}/reject`,
        { approver_pkid, rejection_reason },
      );
      return data;
    },
  });
};
