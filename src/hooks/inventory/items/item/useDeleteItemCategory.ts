import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteItemCategory = () => {
  return useMutation({
    mutationKey: ['deleteItemCategory'],
    mutationFn: async (pkid: string | number) => {
      const response = await AxiosService.AxiosServiceInventory.delete(
        `itemCategory/hard/${pkid}`,
      );
      return response.data;
    },
  });
};
