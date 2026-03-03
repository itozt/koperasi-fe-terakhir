import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteSalesOrder = () => {
  return useMutation({
    mutationKey: ['hardDeleteSalesOrder'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceSales.delete(
        `salesOrder/hard/${pkid}`,
      );
      return data;
    },
  });
};
