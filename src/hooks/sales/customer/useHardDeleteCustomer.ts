import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteCustomer = () => {
  return useMutation({
    mutationKey: ['hardDeleteCustomer'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceSales.delete(
        `customer/hard/${pkid}`,
      );
      return data;
    },
  });
};
