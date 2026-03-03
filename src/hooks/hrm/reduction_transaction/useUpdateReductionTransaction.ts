import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface ReductionTransactionProperty {
  ss_id: number;
  reduction_name_id: number;
  amount: number;
}

interface Update {
  pkid: string | number;
  data: ReductionTransactionProperty;
}

export const useUpdateReductionTransaction = () => {
  return useMutation({
    mutationKey: ['updateReductionTransactionByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.put(
          `reduction_transaction/${pkid}`,
          data,
        );
        return response.data;
      } catch {
        // Handle the error here
        // throw error;
      }
    },
  });
};
