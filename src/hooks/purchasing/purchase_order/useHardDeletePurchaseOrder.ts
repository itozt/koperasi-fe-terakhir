import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeletePurchaseOrder = () => {
  return useMutation({
    mutationKey: ['hardDeletePurchaseOrder'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServicePurchasing.delete(
        `purchaseOrder/hard/${pkid}`,
      );
      return data;
    },
  });
};
