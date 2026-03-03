import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteTransferRequest = () => {
  return useMutation({
    mutationKey: ['deleteTransferRequest'],
    mutationFn: async (pkid: string | number) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `employee_transfer/${pkid}`,
      );
      return data;
    },
  });
};
