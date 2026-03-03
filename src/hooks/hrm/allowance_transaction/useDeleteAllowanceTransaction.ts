import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteAllowanceTransaction = () => {
  return useMutation({
    mutationKey: ['deleteAllowanceTransaction'],
    mutationFn: async (pkid: string | number) => {
      const response = await AxiosService.AxiosServiceHRM.delete(
        `allowance_transaction/${pkid}`,
      );
      return response.data;
    },
  });
};
