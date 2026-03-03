import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteMachine = () => {
  return useMutation({
    mutationKey: ['hardDeletMachine'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceManufacturing.delete(
        `machine/hard/${pkid}`,
      );
      return response.data;
    },
  });
};
