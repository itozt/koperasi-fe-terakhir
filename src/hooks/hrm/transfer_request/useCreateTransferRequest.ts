import { useMutation } from '@tanstack/react-query';

import { TransferRequestProperty } from '@/helpers/utils/hrm/transfer_request';
import AxiosService from '@/services/axiosService';

export const useCreateTransferRequest = () => {
  return useMutation({
    mutationKey: ['createTransferRequest'],
    mutationFn: async (payload: TransferRequestProperty) => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        'employee_transfer',
        payload,
      );
      return data;
    },
  });
};
