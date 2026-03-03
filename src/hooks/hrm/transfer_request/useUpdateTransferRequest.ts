import { useMutation } from '@tanstack/react-query';

import { TransferRequestProperty } from '@/helpers/utils/hrm/transfer_request';
import AxiosService from '@/services/axiosService';

interface UpdateTransferRequest {
  pkid: string | number;
  payload: TransferRequestProperty;
}

export const useUpdateTransferRequest = () => {
  return useMutation({
    mutationKey: ['updateTransferRequestByPkid'],
    mutationFn: async ({ pkid, payload }: UpdateTransferRequest) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `employee_transfer/${pkid}`,
        payload,
      );
      return response.data;
    },
  });
};
