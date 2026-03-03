import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteSupplier = () => {
  return useMutation({
    mutationKey: ['hardDeleteSupplier'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServicePurchasing.delete(
        `supplier/hard/${pkid}`,
      );
      return data;
    },
  });
};
