import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteReductionTransaction = () => {
  return useMutation({
    mutationKey: ['deleteReductionTransaction'],
    mutationFn: async (pkid: string | number) => {
      const response = await AxiosService.AxiosServiceHRM.delete(
        `reduction_transaction/${pkid}`,
      );
      return response.data;
    },
  });
};
