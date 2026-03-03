import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteWorkCenter = () => {
  return useMutation({
    mutationKey: ['hardDeletWorkCenter'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceManufacturing.delete(
        `workCenter/hard/${pkid}`,
      );
      return response.data;
    },
  });
};
