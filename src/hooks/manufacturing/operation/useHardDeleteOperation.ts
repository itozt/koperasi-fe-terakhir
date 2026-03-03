import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteOperation = () => {
  return useMutation({
    mutationKey: ['hardDeletOperation'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceManufacturing.delete(
        `operation/hard/${pkid}`,
      );
      return response.data;
    },
  });
};
