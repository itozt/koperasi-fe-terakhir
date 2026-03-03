import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeletePurchaseRequest = () => {
  return useMutation({
    mutationKey: ['hardDeletePurchaseRequest'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServicePurchasing.delete(
        `purchaseRequest/hard/${pkid}`,
      );
      return data;
    },
  });
};
