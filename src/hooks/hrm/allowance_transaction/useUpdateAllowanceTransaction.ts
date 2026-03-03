import { useMutation } from '@tanstack/react-query';

import { AllowanceTransactionProperty } from '@/helpers/utils/hrm/allowance_transaction';
import AxiosService from '@/services/axiosService';
interface Update {
  pkid: string | number;
  data: AllowanceTransactionProperty;
}
export const useUpdateAllowanceTransaction = () => {
  return useMutation({
    mutationKey: ['updateAllowanceTransactionByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.put(
          `allowance_transaction/${pkid}`,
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
