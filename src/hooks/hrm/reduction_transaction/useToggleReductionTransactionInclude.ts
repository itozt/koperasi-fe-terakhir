import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useToggleReductionTransactionInclude = () => {
  return useMutation({
    mutationKey: ['toggleReductionTransactionInclude'],
    mutationFn: async (pkid: string | number) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `reduction_transaction/${pkid}/toggle-include`,
      );
      return response.data;
    },
  });
};
